import { env } from 'cloudflare:workers'
import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Effect } from 'effect'
import { initLogger } from 'evlog'
import { createAuth } from '@/modules/auth/auth.server'
import { createDb } from '@/server/db.server'
import { localMail } from '@/modules/notifications/mail.table'
import { handleRequest } from '@/server/request.server'
import { runEffect } from '@/server/run-effect.server'
import { loggingConfig } from '@/server/logging-config'
import { diagnoseFailure } from '@/server/diagnose-failure.server'
import { withRequestLog } from '@/server/with-request-log.server'
import { runLoggedJob } from '@/server/run-logged-job.server'
import { LoggerContext } from '@/server/logger-context.server'
import { cachedJson } from '@/modules/analytics/cached-json.server'
import { runMaintenance } from '@/server/maintenance.server'
import entry from '@/server/entry'
import { failureReason } from '@/server/failure-reason'
import { readSession } from '@/modules/auth/session.server'

const events: Record<string, unknown>[] = []
vi.mock('@tanstack/react-start/server', () => ({ getRequest: vi.fn() }))
vi.mock('@tanstack/react-start/server-entry', () => ({ default: { fetch: vi.fn() } }))

beforeEach(() => {
  events.splice(0)
  // Capture real evlog emission after redaction and sampling, not an imitation of emit().
  initLogger({
    ...loggingConfig,
    silent: true,
    drain: ({ event }) => {
      events.push(event)
    },
  })
})
afterEach(() => {
  initLogger({ ...loggingConfig, silent: true, drain: () => {} })
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const signIn = async () => {
  const auth = createAuth(env)
  const email = 'diagnostics@example.com'
  const post = (path: string, body: object) =>
    auth.handler(
      new Request(`${env.APP_URL}/api/auth${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: env.APP_URL },
        body: JSON.stringify(body),
      }),
    )
  expect((await post('/email-otp/send-verification-otp', { email, type: 'sign-in' })).status).toBe(200)
  const [mail] = await createDb(env.DB).select().from(localMail)
  const otp = mail.body.match(/\b\d{6}\b/)![0]
  const response = await post('/sign-in/email-otp', { email, otp })
  expect(response.status).toBe(200)
  return response.headers
    .getSetCookie()
    .map((value) => value.split(';')[0])
    .join('; ')
}

it.each([
  [
    'session',
    'D1_ERROR: D1 DB reset because its code was updated.',
    'D1_RESET',
    'SESSION_UNAVAILABLE',
    'session.read',
  ],
  ['session', 'D1_ERROR: Network connection lost.', 'D1_NETWORK', 'SESSION_UNAVAILABLE', 'session.read'],
  [
    'member',
    'D1_ERROR: D1 DB is overloaded. Too many requests queued.',
    'D1_OVERLOADED',
    'UNAVAILABLE',
    'organizations.memberships',
  ],
])(
  'records a sanitized %s failure through the real session API',
  async (table, message, reason, code, operation) => {
    const cookie = await signIn()
    const privateText = 'https://private.example/destination?token=private-token OTP=123456 IP=192.0.2.9'
    const failure = new Error(`Failed query with params: ${privateText}`, {
      cause: new Error(`${message} ${privateText}`),
    })
    const brokenDb = new Proxy(env.DB, {
      get(target, key) {
        if (key === 'prepare')
          return (sql: string) => {
            if (sql.includes(`from "${table}"`)) throw failure
            return target.prepare(sql)
          }
        return Reflect.get(target, key)
      },
    })
    events.splice(0)
    const context = createExecutionContext()
    const response = await handleRequest(
      new Request(`${env.APP_URL}/api/session`, { headers: { cookie } }),
      { ...env, DB: brokenDb },
      context,
      async () => new Response('management'),
    )
    await waitOnExecutionContext(context)
    expect(response.status).toBe(503)
    const body = await response.text()
    expect(JSON.parse(body)).toMatchObject({ error: { code } })
    const requestLog = events.find((event) => event.path === '/api/session')
    expect(events).toHaveLength(1)
    expect(requestLog).toMatchObject({
      status: 503,
      level: 'error',
      errorCode: code,
      operation,
      failureReason: reason,
    })
    expect(response.headers.get('x-request-id')).toBe(requestLog?.requestId)
    expect(requestLog?.sessionReadMs).toEqual(expect.any(Number))
    if (table === 'member') {
      expect(requestLog?.membershipsReadMs).toEqual(expect.any(Number))
      expect(requestLog?.failureReason).toBe(reason)
    } else {
      // Better Auth enriches the same event before it replaces the original exception.
      expect(requestLog?.diagnostics).toContainEqual(
        expect.objectContaining({ operation: 'auth', failureReason: reason }),
      )
    }
    const output = JSON.stringify(events) + body
    for (const value of [privateText, cookie, 'private-token', '123456', '192.0.2.9', 'Failed query'])
      expect(output).not.toContain(value)
  },
)

it('preserves an unexpected Effect defect for boundary diagnostics', async () => {
  const defect = new Error('D1_ERROR: Network connection lost.')
  await expect(runEffect(Effect.die(defect))).rejects.toMatchObject({
    code: 'INTERNAL_ERROR',
    status: 500,
    cause: defect,
  })
})

it('captures binding acquisition failure before Host dispatch', async () => {
  const response = await entry.fetch(new Request(`${env.APP_URL}/api/session`))
  expect(response.status).toBe(503)
  expect(events).toHaveLength(1)
  expect(events[0]).toMatchObject({
    path: '/request',
    errorCode: 'RUNTIME_NOT_CONFIGURED',
    status: 503,
    level: 'error',
  })
  expect(events[0].requestId).toBe(response.headers.get('x-request-id'))
})

it('records status for an escaping exception without serializing it', async () => {
  const error = new Error('private-escaping-error')
  await expect(
    withRequestLog(new Request(`${env.APP_URL}/health`), async () => {
      throw error
    }),
  ).rejects.toBe(error)
  expect(events).toHaveLength(1)
  expect(events[0]).toMatchObject({ status: 500, failureReason: 'UNKNOWN', level: 'error' })
  expect(JSON.stringify(events)).not.toContain(error.message)
})

it('classifies provider causes rather than D1-looking text in query parameters', () => {
  const wrapper = new Error('Failed query: params: D1_ERROR: Network connection lost.')
  expect(failureReason(wrapper)).toBe('UNKNOWN')
  const provider = new Error('D1_ERROR: D1 DB is overloaded.')
  wrapper.cause = provider
  expect(failureReason(wrapper)).toBe('D1_OVERLOADED')
  provider.cause = wrapper
  expect(failureReason(wrapper)).toBe('D1_OVERLOADED')
})

it('keeps real Better Auth error callbacks in their originating Effect request scope', async () => {
  const cookie = await signIn()
  await Promise.all(
    [
      ['D1_RESET', 'D1_ERROR: D1 DB reset because its code was updated.'],
      ['D1_NETWORK', 'D1_ERROR: Network connection lost.'],
    ].map(([reason, message]) =>
      withRequestLog(new Request(`${env.APP_URL}/api/session`), async (log) => {
        log.set({ expectedReason: reason })
        const db = new Proxy(env.DB, {
          get(target, key) {
            if (key === 'prepare')
              return (sql: string) => {
                if (sql.includes('from "session"')) throw new Error(message)
                return target.prepare(sql)
              }
            return Reflect.get(target, key)
          },
        })
        const result = await runEffect(
          Effect.sleep('5 millis').pipe(
            Effect.andThen(
              Effect.result(
                readSession(new Request(`${env.APP_URL}/api/session`, { headers: { cookie } }), {
                  ...env,
                  DB: db,
                }),
              ),
            ),
          ),
        )
        expect(result._tag).toBe('Failure')
        return new Response(null, { status: 503 })
      }),
    ),
  )
  expect(events).toHaveLength(2)
  for (const reason of ['D1_RESET', 'D1_NETWORK']) {
    const event = events.find((value) => value.expectedReason === reason)!
    expect(event.failureReason).toBe(reason)
    expect(event.diagnostics).toEqual([
      { operation: 'auth', errorCode: 'INTERNAL_ERROR', failureReason: reason },
    ])
  }
})

it('enriches the existing session with only the user ID and no second session lookup', async () => {
  const cookie = await signIn()
  let reads = 0
  const db = new Proxy(env.DB, {
    get(target, key) {
      if (key === 'prepare')
        return (sql: string) => {
          if (sql.includes('from "session"')) reads++
          return target.prepare(sql)
        }
      return Reflect.get(target, key)
    },
  })
  const context = createExecutionContext()
  const response = await handleRequest(
    new Request(`${env.APP_URL}/api/session`, { headers: { cookie } }),
    { ...env, DB: db },
    context,
    async () => new Response('management'),
  )
  await waitOnExecutionContext(context)
  expect(response.status).toBe(200)
  expect(reads).toBe(1)
  expect(events).toHaveLength(1)
  expect(Object.keys(events[0].user as object)).toEqual(['id'])
  expect(events[0].session).toBeUndefined()
  expect(JSON.stringify(events)).not.toContain('diagnostics@example.com')
  expect(JSON.stringify(events)).not.toContain(cookie)
})

it('redacts sensitive fields in real console and drain output and bounds appended diagnostics', async () => {
  const secret = 'synthetic-redaction-marker'
  const output = vi.spyOn(console, 'error').mockImplementation(() => {})
  initLogger({
    ...loggingConfig,
    drain: ({ event }) => {
      events.push(event)
    },
  })
  await withRequestLog(new Request(`${env.APP_URL}/health`), async (log) => {
    log.set({
      token: secret,
      headers: { authorization: secret },
      provider: { url: secret, params: [secret], message: secret, stack: secret },
      ipAddress: secret,
    })
    await runEffect(
      Effect.forEach(
        Array.from({ length: 15 }, (_, index) => index),
        (index) => diagnoseFailure(`failure.${index}`, new Error(secret)),
      ),
    )
    return new Response('ok')
  })
  expect(events).toHaveLength(1)
  expect(events[0].diagnostics).toHaveLength(12)
  expect(JSON.stringify(events)).not.toContain(secret)
  expect(output).toHaveBeenCalledTimes(1)
  expect(JSON.stringify(output.mock.calls)).not.toContain(secret)
})

it('omits raw parameters on matched and unknown API routes', async () => {
  const context = createExecutionContext()
  for (const path of ['/api/organizations/private-route-token/links', '/api/private-route-token']) {
    await handleRequest(
      new Request(`${env.APP_URL}${path}?token=private-route-token`),
      env,
      context,
      async () => new Response('management'),
    )
  }
  await waitOnExecutionContext(context)
  expect(events.map((event) => event.path)).toEqual(['/api/organizations/:organizationId/links', '/api/*'])
  expect(JSON.stringify(events)).not.toContain('private-route-token')
})

it('records unknown renderer failures without headers, exception text or incoming request IDs', async () => {
  const context = createExecutionContext()
  const secret = 'private-renderer-secret'
  const response = await handleRequest(
    new Request(`${env.APP_URL}/${secret}?otp=${secret}`, {
      headers: {
        cookie: secret,
        authorization: secret,
        'cf-connecting-ip': secret,
        referer: secret,
        'x-request-id': secret,
        traceparent: secret,
      },
    }),
    env,
    context,
    async () => {
      throw new Error(secret)
    },
  )
  expect(response.status).toBe(500)
  expect(events).toHaveLength(1)
  expect(events[0]).toMatchObject({
    path: '/management',
    status: 500,
    level: 'error',
    failureReason: 'UNKNOWN',
  })
  expect(events[0].requestId).toBe(response.headers.get('x-request-id'))
  expect(JSON.stringify(events) + (await response.text())).not.toContain(secret)
})

it('isolates concurrent requests and parallel Effect fiber diagnostics in Workers', async () => {
  const responses = await Promise.all(
    ['first', 'second'].map((marker, index) =>
      withRequestLog(new Request(`${env.APP_URL}/health`), async (log) => {
        log.set({ marker })
        await runEffect(
          Effect.all(
            [0, 1, 2].map((fiber) =>
              Effect.sleep(`${(index ? 3 : 7) + fiber} millis`).pipe(
                Effect.andThen(
                  diagnoseFailure(
                    `${marker}.${fiber}`,
                    new Error(index ? 'private-exception' : 'D1_ERROR: Network connection lost.'),
                  ),
                ),
              ),
            ),
            { concurrency: 'unbounded' },
          ),
        )
        expect(LoggerContext.scope.storage.getStore()).toBe(log)
        return new Response(marker)
      }),
    ),
  )
  expect(events).toHaveLength(2)
  for (let index = 0; index < responses.length; index++) {
    const marker = index ? 'second' : 'first'
    const event = events.find((value) => value.marker === marker)!
    expect(event.requestId).toBe(responses[index].headers.get('x-request-id'))
    expect(event.failureReason).toBe(index ? 'UNKNOWN' : 'D1_NETWORK')
    expect(event.diagnostics).toEqual(
      [0, 1, 2].map((fiber) => ({
        operation: `${marker}.${fiber}`,
        errorCode: 'INTERNAL_ERROR',
        failureReason: index ? 'UNKNOWN' : 'D1_NETWORK',
      })),
    )
  }
  expect(LoggerContext.scope.storage.getStore()).toBeUndefined()
  expect(JSON.stringify(events)).not.toContain('private-exception')
})

it('owns and correlates a failing child job after the parent event has emitted', async () => {
  const context = createExecutionContext()
  let release!: () => void
  const barrier = new Promise<void>((resolve) => {
    release = resolve
  })
  const warn = vi.spyOn(console, 'warn')
  const response = await withRequestLog(new Request(`${env.APP_URL}/health`), async () => {
    context.waitUntil(
      runLoggedJob('analytics.record', async () => {
        await barrier
        await runEffect(diagnoseFailure('analytics.cache.write', new Error('private-job-error')))
        throw new Error('D1_ERROR: D1 DB is overloaded. private-job-error')
      }),
    )
    return new Response('ok')
  })
  expect(events).toHaveLength(1)
  expect(events[0].failed).toBeUndefined()
  release()
  await waitOnExecutionContext(context)
  expect(events).toHaveLength(2)
  expect(events[1]).toMatchObject({
    operation: 'analytics.record',
    parentRequestId: response.headers.get('x-request-id'),
    level: 'error',
    failureReason: 'D1_OVERLOADED',
  })
  expect(events[1].requestId).not.toBe(events[0].requestId)
  expect(events[0].failed).toBeUndefined()
  expect(events[1].diagnostics).toEqual([
    { operation: 'analytics.cache.write', errorCode: 'INTERNAL_ERROR', failureReason: 'UNKNOWN' },
  ])
  expect(JSON.stringify(events)).not.toContain('private-job-error')
  expect(warn).not.toHaveBeenCalled()
})

it('retains successful results while recording recovered cache failures in the request event', async () => {
  vi.stubGlobal('caches', {
    open: async () => ({
      match: async () => {
        throw new Error('private-cache-key')
      },
      put: async () => {
        throw new Error('private-cache-body')
      },
    }),
  })
  await withRequestLog(new Request(`${env.APP_URL}/api/session`), async () => {
    const value = await runEffect(
      cachedJson('private-cache-key', 60, Effect.succeed({ count: 17 }), () => true),
    )
    expect(value).toEqual({ count: 17 })
    return Response.json(value)
  })
  expect(events).toHaveLength(1)
  expect(events[0]).toMatchObject({ status: 200, level: 'error', failed: true })
  expect(events[0].diagnostics).toEqual(
    ['analytics.cache.read', 'analytics.cache.write'].map((operation) => ({
      operation,
      errorCode: 'UNAVAILABLE',
      failureReason: 'UNKNOWN',
    })),
  )
  expect(JSON.stringify(events)).not.toContain('private-cache')
})

it('records cron failures with safe classification and a standalone job ID', async () => {
  const brokenDb = new Proxy(env.DB, {
    get(target, key) {
      if (key === 'prepare')
        return () => {
          throw new Error('D1_ERROR: storage operation exceeded timeout. private-cron-error')
        }
      return Reflect.get(target, key)
    },
  })
  await runMaintenance({ ...env, DB: brokenDb })
  expect(events).toHaveLength(1)
  expect(events[0]).toMatchObject({
    operation: 'maintenance',
    level: 'error',
    failureReason: 'D1_TIMEOUT',
    errorCode: 'UNAVAILABLE',
  })
  expect(events[0].requestId).toEqual(expect.any(String))
  expect(events[0].parentRequestId).toBeUndefined()
  expect(JSON.stringify(events)).not.toContain('private-cron-error')
})
