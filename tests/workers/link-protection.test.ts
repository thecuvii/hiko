import { env } from 'cloudflare:workers'
import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { eq } from 'drizzle-orm'
import { Effect } from 'effect'
import { afterEach, expect, it, vi } from 'vitest'
import { Actor } from '@/modules/auth/actor.server'
import { rateLimit, user } from '@/modules/auth/auth.table'
import { domain } from '@/modules/domains/domain.table'
import { bulkLinks } from '@/modules/links/bulk-links.server'
import { deleteLink } from '@/modules/links/delete-link.server'
import { link } from '@/modules/links/link.table'
import { listLinks } from '@/modules/links/list-links.server'
import { saveLink } from '@/modules/links/save-link.server'
import { exportLinks } from '@/modules/links/transfer/export-links.server'
import { importLinks } from '@/modules/links/transfer/import-links.server'
import { draftLink } from '@/modules/links/draft-link.server'
import { createDb } from '@/server/db.server'
import { handleRequest } from '@/server/request.server'
import { runEffect } from '@/server/run-effect.server'
import { serviceLayers, type Services } from '@/server/service-layers.server'
import type { AppError } from '@/server/app-error'
import { seedOrganization } from './seed-organization'

vi.mock('@tanstack/react-start/server', () => ({ getRequest: vi.fn() }))
afterEach(() => vi.restoreAllMocks())

const hostname = 'protected.example.com'
const password = '  exact password  '

async function fixture() {
  const db = createDb(env.DB)
  const account = {
    id: 'protection-owner',
    name: 'Protection owner',
    email: 'protection@example.com',
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await db.insert(user).values(account)
  const organizationId = await seedOrganization(db, account)
  const domainId = crypto.randomUUID()
  await db.insert(domain).values({
    id: domainId,
    organizationId,
    hostname,
    provider: 'cloudflare-worker',
    ownershipToken: 'proof',
    ownershipVerified: true,
    dnsStatus: 'active',
    tlsStatus: 'active',
    providerStatus: 'active',
    enabled: true,
    isDefault: true,
    nextCheckAt: Date.now(),
    createdAt: Date.now(),
  })
  const run = <A>(effect: Effect.Effect<A, AppError, Actor | Services>) =>
    runEffect(
      effect.pipe(
        Effect.provideService(Actor, {
          type: 'user',
          name: 'Tester',
          id: account.id,
          userId: account.id,
          organizationId,
          role: 'owner',
          scopes: null,
          instanceAdmin: false,
        }),
        Effect.provide(serviceLayers(env)),
      ),
    )
  const created = await run(
    saveLink({
      domainId,
      slug: 'private',
      destination: 'https://destination.example/path',
      password,
    }),
  )
  return { db, run, created, domainId }
}

async function visit(path: string, init: RequestInit = {}, bindings: Cloudflare.Env = env) {
  const context = createExecutionContext()
  const response = await handleRequest(
    new Request(`https://${hostname}${path}`, init),
    bindings,
    context,
    async () => new Response('management'),
  )
  await waitOnExecutionContext(context)
  return response
}

it('stores only a salted verifier and exposes only passwordProtected through public operations', async () => {
  const { db, run, created } = await fixture()
  expect(created).toMatchObject({ passwordProtected: true })
  expect(JSON.stringify(created)).not.toContain(password)
  expect(created).not.toHaveProperty('passwordHash')
  const [stored] = await db.select().from(link).where(eq(link.id, created.id))
  expect(stored.passwordHash).toMatch(/^scrypt\$32768\$8\$3\$[a-f0-9]{32}\$[a-f0-9]{64}$/)
  expect(stored.passwordHash).not.toContain(password)
  const second = await run(
    saveLink({ domainId: created.domainId, slug: 'second', destination: created.destination, password }),
  )
  const [other] = await db.select().from(link).where(eq(link.id, second.id))
  expect(other.passwordHash).not.toBe(stored.passwordHash)
  const listed = (await run(listLinks({}))).items[0]
  expect(listed).toMatchObject({ passwordProtected: true })
  expect(listed).not.toHaveProperty('passwordHash')
})

it('challenges GET and HEAD, ignores URL passwords, and unlocks only same-origin form posts', async () => {
  await fixture()
  for (const path of [
    '/private',
    `/private?password=${encodeURIComponent(password)}&pw=${encodeURIComponent(password)}`,
  ]) {
    const response = await visit(path)
    expect(response.status).toBe(401)
    expect(response.headers.get('location')).toBeNull()
    expect(await response.text()).not.toContain('destination.example')
  }
  const head = await visit('/private', { method: 'HEAD' })
  expect(head.status).toBe(401)
  expect(await head.text()).toBe('')
  const wrong = await visit('/private?campaign=one', {
    method: 'POST',
    headers: { origin: `https://${hostname}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: 'password=not-the-password',
  })
  expect(wrong.status).toBe(401)
  expect(wrong.headers.get('set-cookie')).toBeNull()
  const crossOrigin = await visit('/private', {
    method: 'POST',
    headers: { origin: 'https://attacker.example', 'content-type': 'application/x-www-form-urlencoded' },
    body: `password=${encodeURIComponent(password)}`,
  })
  expect(crossOrigin.status).toBe(403)
  expect(crossOrigin.headers.get('content-type')).toContain('text/html')
  expect(await crossOrigin.text()).toContain('<form method="post" action="/private"')
  const success = await visit('/private?campaign=one&campaign=two', {
    method: 'POST',
    headers: { origin: `https://${hostname}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: `password=${encodeURIComponent(password)}`,
  })
  expect(success.status).toBe(303)
  expect(success.headers.get('location')).toBe('/private?campaign=one&campaign=two')
  const cookie = success.headers.get('set-cookie')!
  expect(cookie).toContain('Max-Age=3600')
  expect(cookie).toContain('HttpOnly')
  expect(cookie).toContain('SameSite=Lax')
  expect(cookie).toContain('Secure')
  expect(cookie).toContain('Path=/private')
  expect(cookie).not.toContain('Domain=')
  expect(cookie).not.toContain(password.trim())
  const authorized = await visit('/private?campaign=visitor', { headers: { cookie: cookie.split(';')[0] } })
  expect(authorized.status).toBe(302)
  expect(authorized.headers.get('location')).toBe('https://destination.example/path?campaign=visitor')
})

it('rejects oversized bodies, leaves unprotected POST disabled, and invalidates cookies on password change only', async () => {
  const { run, created, domainId } = await fixture()
  const unlock = await visit('/private', {
    method: 'POST',
    headers: { origin: `https://${hostname}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: `password=${encodeURIComponent(password)}`,
  })
  const cookie = unlock.headers.get('set-cookie')!.split(';')[0]
  const edited = await run(
    saveLink(
      {
        domainId,
        slug: 'private',
        destination: 'https://destination.example/edited',
        title: 'ordinary edit',
      },
      created.id,
      created.version,
    ),
  )
  expect((await visit('/private', { headers: { cookie } })).status).toBe(302)
  const changed = await run(
    saveLink(
      {
        domainId,
        slug: 'private',
        destination: edited.destination,
        password: 'replacement password',
      },
      edited.id,
      edited.version,
    ),
  )
  expect(changed.passwordProtected).toBe(true)
  expect((await visit('/private', { headers: { cookie } })).status).toBe(401)
  const huge = await visit('/private', {
    method: 'POST',
    headers: { origin: `https://${hostname}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: `password=${'x'.repeat(4097)}`,
  })
  expect(huge.status).toBe(413)
  expect(await huge.text()).toContain('The request is too large.')
  const open = await run(saveLink({ domainId, slug: 'open', destination: 'https://open.example' }))
  expect(open.passwordProtected).toBe(false)
  const post = await visit('/open', { method: 'POST' })
  expect(post.status).toBe(405)
  expect(post.headers.get('content-type')).toContain('text/html')
  expect(post.headers.get('allow')).toBe('GET, HEAD')
  const postPage = await post.text()
  expect(postPage).toContain('Open this short link in a browser.')
  expect(postPage).not.toContain('METHOD_NOT_ALLOWED')
  const put = await visit('/private', { method: 'PUT' })
  expect(put.status).toBe(405)
  expect(put.headers.get('allow')).toBe('GET, HEAD, POST')
  await run(bulkLinks([changed.id], 'archive'))
  const gone = await visit('/private')
  expect(gone.status).toBe(410)
  expect(await gone.text()).not.toContain('<form')
})

it('exports protection without a verifier and requires a fresh password to import', async () => {
  const { run, created } = await fixture()
  const exported = await run(exportLinks({}))
  expect(exported.links[0]).toMatchObject({ passwordProtected: true, ios: null, android: null, geo: {} })
  expect(JSON.stringify(exported)).not.toContain(password)
  expect(JSON.stringify(exported)).not.toContain('scrypt')
  await run(deleteLink(created.id))
  const closed = await run(importLinks(exported.links, false))
  expect(closed[0]).toMatchObject({ ok: false })
  expect(closed[0]).toHaveProperty('error', expect.stringContaining('new password'))
  const imported = await run(
    importLinks([{ ...exported.links[0], password: 'fresh-import-password' }], false),
  )
  expect(imported[0]).toMatchObject({ ok: true, item: { passwordProtected: true } })
})

it('validates passwords without hashing on dry runs and names the field that failed', async () => {
  const { run, domainId } = await fixture()
  const checked = await run(
    draftLink({ domainId, destination: 'https://destination.example', password }, null),
  )
  expect(checked).toMatchObject({ passwordProtected: true, passwordHash: { unhashed: password } })
  const row = { hostname, destination: 'https://destination.example/imported' }
  const preview = await run(
    importLinks(
      [
        { ...row, password: 'fresh-import-password' },
        { ...row, password: 'short' },
        { ...row, passwordProtected: 'tru' },
        { ...row, tags: 'marketing' },
        { ...row, geo: { de: 'https://de.example' } },
        { ...row, destination: 'javascript:alert(1)' },
      ],
      true,
    ),
  )
  expect(preview.map((outcome) => (outcome.ok ? 'ok' : outcome.error))).toEqual([
    'ok',
    'Use a password of 8 to 128 characters.',
    'Use true or false for password protection.',
    'Use a JSON list of up to 20 tags, each up to 32 characters, like ["launch"].',
    'Choose up to 50 countries using uppercase country codes and valid URLs.',
    'Enter an http:// or https:// destination URL without credentials.',
  ])
  const protectedRows = Array.from({ length: 11 }, () => ({ ...row, password: 'fresh-import-password' }))
  expect(await run(importLinks(protectedRows, true))).toHaveLength(11)
  await expect(run(importLinks(protectedRows, false))).rejects.toMatchObject({ code: 'TOO_MANY_ROWS' })
})

it('limits guesses per client and link before verification, without storing client IPs', async () => {
  const { db, created } = await fixture()
  const post = (ip: string, candidate: string) =>
    visit('/private', {
      method: 'POST',
      headers: {
        origin: `https://${hostname}`,
        'content-type': 'application/x-www-form-urlencoded',
        'cf-connecting-ip': ip,
      },
      body: new URLSearchParams({ password: candidate }),
    })
  for (let attempt = 0; attempt < 5; attempt++)
    expect((await post('192.0.2.41', 'wrong-password')).status).toBe(401)
  const limited = await post('192.0.2.41', password)
  expect(limited.status).toBe(429)
  expect(limited.headers.get('retry-after')).toBe('60')
  expect(limited.headers.get('set-cookie')).toBeNull()
  expect((await post('192.0.2.42', password)).status).toBe(303)
  expect(JSON.stringify(await db.select().from(rateLimit))).not.toContain('192.0.2.')
  await db
    .update(rateLimit)
    .set({ count: 100 })
    .where(eq(rateLimit.key, `link-password:${created.id}`))
  expect((await post('192.0.2.43', password)).status).toBe(429)
})

it('keeps one flooding client from locking others out and treats an IPv6 /64 as one client', async () => {
  const { db, created } = await fixture()
  const post = (ip: string, candidate = 'wrong-password') =>
    visit('/private', {
      method: 'POST',
      headers: {
        origin: `https://${hostname}`,
        'content-type': 'application/x-www-form-urlencoded',
        'cf-connecting-ip': ip,
      },
      body: new URLSearchParams({ password: candidate }),
    })
  for (let attempt = 0; attempt < 120; attempt++) await post('192.0.2.50')
  const [shared] = await db
    .select()
    .from(rateLimit)
    .where(eq(rateLimit.key, `link-password:${created.id}`))
  expect(shared.count).toBe(5)
  expect((await post('192.0.2.51', password)).status).toBe(303)
  for (let attempt = 0; attempt < 5; attempt++)
    expect((await post(`2001:db8:1:2:${attempt}::1`)).status).toBe(401)
  expect((await post('2001:0db8:0001:0002:ffff::9', password)).status).toBe(429)
  expect((await post('2001:db8:1:3::1', password)).status).toBe(303)
})

it('rejects tampered, expired and moved-path cookies and preserves protection through bulk actions', async () => {
  const { run, created, db } = await fixture()
  const unlocked = await visit('/private', {
    method: 'POST',
    headers: { origin: `https://${hostname}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ password }),
  })
  const cookie = unlocked.headers.get('set-cookie')!.split(';')[0]
  const tampered = `${cookie.slice(0, -1)}${cookie.endsWith('0') ? '1' : '0'}`
  expect((await visit('/private', { headers: { cookie: tampered } })).status).toBe(401)
  await run(bulkLinks([created.id], 'tag', ['protected']))
  expect((await visit('/private', { headers: { cookie } })).status).toBe(302)
  await db.update(link).set({ slug: 'moved' }).where(eq(link.id, created.id))
  expect((await visit('/moved', { headers: { cookie } })).status).toBe(401)
  await db.update(link).set({ slug: 'private' }).where(eq(link.id, created.id))
  const expiry = Number(cookie.split('=')[1].split('.')[0])
  vi.spyOn(Date, 'now').mockReturnValue(expiry)
  expect((await visit('/private', { headers: { cookie } })).status).toBe(401)
})
