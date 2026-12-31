import { Effect } from 'effect'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { analyticsEngineLayer } from '@/modules/analytics/analytics-engine.server'
import { Analytics } from '@/modules/analytics/analytics.service.server'
import type { AnalyticsFilter } from '@/modules/analytics/analytics.schema'
import { analyticsWindow } from '@/modules/analytics/analytics-window'
import { sqlTime } from '@/modules/analytics/analytics-where.server'
import { runAnalyticsSql } from '@/modules/analytics/run-analytics-sql.server'

const baseEnv = {
  APP_URL: 'http://localhost:3000',
  ENVIRONMENT: 'development',
  MAIL_PROVIDER: 'local',
  MAIL_FROM: 'hiko@example.com',
  BETTER_AUTH_SECRET: 'test-only-auth-secret-never-use-in-production',
  VISITOR_HASH_SECRET: 'test-only-visitor-secret',
  ADMIN_EMAILS: '',
  CF_ACCOUNT_ID: '',
  CF_API_TOKEN: '',
  CF_ANALYTICS_TOKEN: '',
  CF_SAAS_ZONE_ID: '',
  CF_CNAME_TARGET: '',
  CF_WORKER_NAME: 'hiko',
  ANALYTICS_DATASET: 'hiko_clicks',
  RESEND_API_KEY: '',
} as unknown as Cloudflare.Env

const log = vi.hoisted(() => ({ set: vi.fn(), setLevel: vi.fn(), emit: vi.fn() }))
vi.mock('evlog', async (original) => ({
  ...(await original<typeof import('evlog')>()),
  createRequestLogger: () => log,
}))

const now = Date.UTC(2026, 8, 29, 12, 30)

beforeEach(() => vi.clearAllMocks())
afterEach(() => vi.unstubAllGlobals())

describe('Analytics Engine adapter with local SDK and HTTP mocks', () => {
  it('sends Analytics SQL through the dedicated token and decodes rows', async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      expect(url).toBe('https://api.cloudflare.com/client/v4/accounts/domain-account/analytics_engine/sql')
      expect(init?.method).toBe('POST')
      expect(init?.headers).toEqual({
        Authorization: 'Bearer analytics-token',
        'Content-Type': 'text/plain',
      })
      expect(init?.body).toBe('SELECT custom_clicks.value FROM custom_clicks')
      return Response.json({ data: [{ value: 'direct' }, { value: 17 }, { value: null }] })
    })
    vi.stubGlobal('fetch', fetchMock)

    const rows = await Effect.runPromise(
      runAnalyticsSql(
        {
          ...baseEnv,
          CF_ACCOUNT_ID: 'domain-account',
          CF_API_TOKEN: 'domain-token',
          CF_ANALYTICS_TOKEN: 'analytics-token',
          ANALYTICS_DATASET: 'custom_clicks',
        },
        'SELECT {table}.value FROM {table}',
      ),
    )

    expect(rows).toEqual([{ value: 'direct' }, { value: 17 }, { value: null }])
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['missing account', { CF_ACCOUNT_ID: '' }],
    ['missing analytics token', { CF_ANALYTICS_TOKEN: '' }],
    ['empty dataset', { ANALYTICS_DATASET: '' }],
    ['unsafe dataset', { ANALYTICS_DATASET: 'clicks; DROP TABLE links' }],
  ])('returns null without network I/O for %s', async (_name, override) => {
    const fetchMock = vi.fn(() => {
      throw new Error('Unexpected network request')
    })
    vi.stubGlobal('fetch', fetchMock)

    const rows = await Effect.runPromise(
      runAnalyticsSql(
        {
          ...baseEnv,
          CF_ACCOUNT_ID: 'analytics-account',
          CF_ANALYTICS_TOKEN: 'analytics-token',
          ANALYTICS_DATASET: 'custom_clicks',
          ...override,
        },
        'SELECT * FROM {table}',
      ),
    )

    expect(rows).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each([
    ['a provider error', () => new Response('rate limited', { status: 429 })],
    ['a malformed provider payload', () => Response.json({ data: { visits: 0 } })],
  ])('fails with the public error instead of returning zero rows for %s', async (_name, response) => {
    const fetchMock = vi.fn(async () => response())
    vi.stubGlobal('fetch', fetchMock)

    const result = await Effect.runPromise(
      Effect.result(
        runAnalyticsSql(
          {
            ...baseEnv,
            CF_ACCOUNT_ID: 'analytics-account',
            CF_ANALYTICS_TOKEN: 'analytics-token',
            ANALYTICS_DATASET: 'custom_clicks',
          },
          'SELECT visits FROM {table}',
        ),
      ),
    )
    expect(result).toMatchObject({
      _tag: 'Failure',
      failure: {
        _tag: 'AppError',
        code: 'UNAVAILABLE',
        status: 503,
        message: 'Analytics are temporarily unavailable.',
      },
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  const summary = async (filter: AnalyticsFilter) => {
    const statements: string[] = []
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const sql = String(init?.body)
      statements.push(sql)
      if (sql.includes(' AS period,'))
        return Response.json({
          data: [
            { period: 'current', visits: filter.bots ? 5 : 2, visitors: 2, sampling: 1 },
            { period: 'previous', visits: 3, visitors: 1, sampling: 1 },
          ],
        })
      if (sql.includes('AND NOT (')) return Response.json({ data: [{ visits: 3 }] })
      if (sql.includes(' AS bucket,'))
        return Response.json({ data: [{ bucket: '2026-09-29', visits: 2, visitors: 2, sampling: 1 }] })
      return Response.json({ data: [] })
    })
    vi.stubGlobal('fetch', fetchMock)
    const layer = analyticsEngineLayer({ ...baseEnv, CF_ACCOUNT_ID: 'account', CF_ANALYTICS_TOKEN: 'token' })
    const window = analyticsWindow(filter, now)!
    const org = crypto.randomUUID()
    const result = await Effect.runPromise(
      Effect.flatMap(Analytics, (analytics) => analytics.summary(org, filter, window)).pipe(
        Effect.provide(layer),
      ),
    )
    return { result, statements, org, window }
  }

  it('does not query beyond retention or turn an unavailable previous period into zero', async () => {
    const { result, statements, window } = await summary({ range: '90d', tz: 'UTC' })
    expect(result.previous).toBeNull()
    expect(statements.find((statement) => statement.includes(' AS period,'))).toContain(
      `timestamp >= ${sqlTime(window.start)}`,
    )
    expect(statements.join('\n')).not.toContain(sqlTime(window.start - (window.end - window.start)))
  })
})
