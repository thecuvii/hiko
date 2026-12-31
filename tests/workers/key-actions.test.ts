import { env } from 'cloudflare:workers'
import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { eq } from 'drizzle-orm'
import { expect, it, vi } from 'vitest'
import { createDb } from '@/server/db.server'
import { handleRequest } from '@/server/request.server'
import { createAuth } from '@/modules/auth/auth.server'
import { user } from '@/modules/auth/auth.table'
import { localMail } from '@/modules/notifications/mail.table'
import { apiKey } from '@/modules/api-keys/api-key.table'
import { audit } from '@/modules/audit/audit.table'
import { createApiClient } from '@/modules/api/create-api-client'
import { unwrap } from '@/modules/api/unwrap'
import { seedOrganization } from './seed-organization'

vi.mock('@tanstack/react-start/server', () => ({ getRequest: vi.fn() }))

async function fixture() {
  const db = createDb(env.DB)
  const person = {
    id: crypto.randomUUID(),
    name: 'Owner',
    email: 'keys@example.com',
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await db.insert(user).values(person)
  const org = await seedOrganization(db, person)
  const limiter = { limit: vi.fn((options: RateLimitOptions) => env.API_KEY_RATE_LIMITER.limit(options)) }
  const bindings = {
    ...env,
    CF_ACCOUNT_ID: 'test-account',
    CF_ANALYTICS_TOKEN: 'test-analytics',
    API_KEY_RATE_LIMITER: limiter,
  }
  const auth = createAuth(bindings)
  const post = (path: string, body: object) =>
    auth.handler(
      new Request(`${env.APP_URL}/api/auth${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: env.APP_URL },
        body: JSON.stringify(body),
      }),
    )
  expect(
    (await post('/email-otp/send-verification-otp', { email: person.email, type: 'sign-in' })).status,
  ).toBe(200)
  const [mail] = await db.select().from(localMail).where(eq(localMail.recipient, person.email))
  const signedIn = await post('/sign-in/email-otp', {
    email: person.email,
    otp: mail.body.match(/\b\d{6}\b/)![0],
  })
  expect(signedIn.status).toBe(200)
  const cookie = signedIn.headers
    .getSetCookie()
    .map((value) => value.split(';')[0])
    .join('; ')
  const client = (token?: string) =>
    createApiClient(env.APP_URL, {
      token,
      fetch: async (input, init) => {
        const headers = new Headers(init?.headers)
        if (!token) {
          headers.set('cookie', cookie)
          headers.set('origin', env.APP_URL)
        }
        const context = createExecutionContext()
        const response = await handleRequest(
          new Request(input as RequestInfo, { ...init, headers }),
          bindings,
          context,
          async () => new Response('management'),
        )
        await waitOnExecutionContext(context)
        return response
      },
    })
  return { db, org, client, limiter, owner: client().organizations({ organizationId: org }) }
}

it('normalizes write access, throttles last-used updates and rate limits each key', async () => {
  const { db, org, client, limiter, owner } = await fixture()
  const created = await unwrap(owner.keys.post({ name: '  Write  ', scopes: ['links:write'] }))
  const reader = client(created.token).organizations({ organizationId: org })
  await unwrap(reader.links.get())
  const [stored] = await db.select().from(apiKey)
  expect(stored).toMatchObject({ name: 'Write', scopes: ['links:read', 'links:write'] })
  expect(stored.lastUsedAt).toBeGreaterThan(Date.now() - 5_000)
  await unwrap(reader.links.get())
  expect((await db.select().from(apiKey))[0].lastUsedAt).toBe(stored.lastUsedAt)
  expect(limiter.limit).toHaveBeenLastCalledWith({ key: created.id })
  limiter.limit.mockResolvedValueOnce({ success: false })
  expect((await reader.links.get()).error?.status).toBe(429)
  await db
    .update(apiKey)
    .set({ lastUsedAt: Date.now() - 61_000 })
    .where(eq(apiKey.id, created.id))
  await unwrap(reader.links.get())
  expect((await db.select().from(apiKey))[0].lastUsedAt).toBeGreaterThan(Date.now() - 5_000)
})

it('rolls through the Eden JSON transport, invalidates the old secret, and rejects expired or revoked keys', async () => {
  const { db, org, client, owner } = await fixture()
  const created = await unwrap(owner.keys.post({ name: 'Read', scopes: ['links:read'] }))
  const rolled = await unwrap(owner.keys({ id: created.id }).roll.post({}))
  expect(rolled.token).not.toBe(created.token)
  expect((await client(created.token).organizations({ organizationId: org }).links.get()).error?.status).toBe(
    401,
  )
  await unwrap(client(rolled.token).organizations({ organizationId: org }).links.get())
  const [stored] = await db.select().from(apiKey)
  expect(stored).toMatchObject({ id: created.id, name: 'Read', scopes: ['links:read'] })
  await db
    .update(apiKey)
    .set({ expiresAt: Date.now() - 1 })
    .where(eq(apiKey.id, created.id))
  expect((await owner.keys({ id: created.id }).roll.post({})).error?.status).toBe(404)
  expect((await db.select().from(apiKey))[0].tokenHash).toBe(stored.tokenHash)
  expect(await db.select().from(audit).where(eq(audit.action, 'api_key.rolled'))).toHaveLength(1)
  await db.update(apiKey).set({ expiresAt: null, revokedAt: Date.now() }).where(eq(apiKey.id, created.id))
  expect((await owner.keys({ id: created.id }).roll.post({})).error?.status).toBe(404)
})
