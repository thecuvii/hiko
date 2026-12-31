import { env } from 'cloudflare:workers'
import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { expect, it, vi } from 'vitest'
import { Effect, Layer } from 'effect'
import { eq } from 'drizzle-orm'
import { createDb } from '@/server/db.server'
import { user } from '@/modules/auth/auth.table'
import { Actor } from '@/modules/auth/actor.server'
import { seedOrganization } from './seed-organization'
import { domain } from '@/modules/domains/domain.table'
import { addDomain } from '@/modules/domains/add-domain.server'
import { DomainProvider } from '@/modules/domains/domain-provider.server'
import { normalizeBasePath } from '@/modules/domains/normalize-base-path'
import { parseShortPath } from '@/modules/domains/parse-short-path'
import { validBasePath } from '@/modules/domains/valid-base-path'
import { deleteLink } from '@/modules/links/delete-link.server'
import { saveLink } from '@/modules/links/save-link.server'
import { bulkLinks } from '@/modules/links/bulk-links.server'
import { exportLinks } from '@/modules/links/transfer/export-links.server'
import { importLinks } from '@/modules/links/transfer/import-links.server'
import { shortUrl } from '@/modules/links/short-url'
import { runEffect } from '@/server/run-effect.server'
import { serviceLayers } from '@/server/service-layers.server'
import type { Services } from '@/server/service-layers.server'
import type { AppError } from '@/server/app-error'
import { handleRequest } from '@/server/request.server'

vi.mock('@tanstack/react-start/server', () => ({ getRequest: vi.fn() }))

// Matches an instance without custom hostnames; zone lookups never reach Cloudflare.
const provider = Layer.succeed(DomainProvider, {
  available: ['cloudflare-worker', 'cloudflare-route'],
  findZone: () => Effect.succeed('a'.repeat(32)),
  inspect: () => Effect.die('Domain checks are not part of these tests.'),
  remove: () => Effect.void,
})

async function workspace(id: string) {
  const db = createDb(env.DB)
  const account = {
    id,
    name: id,
    email: `${id}@example.com`,
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await db.insert(user).values(account)
  const org = await seedOrganization(db, account)
  const run = <A>(effect: Effect.Effect<A, AppError, Actor | Services>, instanceAdmin = true) =>
    runEffect(
      effect.pipe(
        Effect.provideService(Actor, {
          type: 'user',
          name: 'Tester',
          id,
          userId: id,
          organizationId: org,
          role: 'owner',
          scopes: null,
          instanceAdmin,
        }),
        Effect.provide(provider),
        Effect.provide(serviceLayers(env)),
      ),
    )
  const connect = (basePath: string) =>
    run(
      addDomain({ hostname: 'site.example.com', basePath, provider: 'cloudflare-route' }, 'hiko.example.com'),
    )
  const ready = async (basePath: string) => {
    const record = await connect(basePath)
    await db
      .update(domain)
      .set({ providerStatus: 'active', dnsStatus: 'inherited', tlsStatus: 'inherited' })
      .where(eq(domain.id, record.id))
    return record
  }
  return { org, run, connect, ready, db }
}

async function request(path: string, method = 'GET') {
  const ctx = createExecutionContext()
  const response = await handleRequest(
    new Request(`https://site.example.com${path}`, { method }),
    env,
    ctx,
    async () => new Response('management'),
  )
  await waitOnExecutionContext(ctx)
  return response
}

it('normalizes prefixes without accepting URL syntax or encoded separators', () => {
  expect(normalizeBasePath(' /go/ ')).toBe('/go')
  for (const path of ['', '/go', '/go/team', '/Go_2']) expect(validBasePath(path)).toBe(true)
  for (const path of ['go', '//go', '/go/*', '/go?x=1', '/go#x', '/go/..', '/%67o', '/go\\x', '/go//team'])
    expect(validBasePath(path)).toBe(false)
  expect(parseShortPath('/go/ABC')).toEqual({ basePath: '/go', slug: 'ABC' })
  for (const path of ['/go/%2Fabc', '/go/%', '/go//abc', '/%67o/abc']) expect(parseShortPath(path)).toBeNull()
})

it('restricts path assignment to instance administrators and rejects invalid provider/prefix pairs', async () => {
  const w = await workspace('owner')
  const input = {
    hostname: 'site.example.com',
    basePath: '/go',
    provider: 'cloudflare-route',
  }
  await expect(w.run(addDomain(input, 'hiko.example.com'), false)).rejects.toThrow('instance administrator')
  for (const change of [
    { basePath: '' },
    { basePath: '/go/*' },
    { provider: 'cloudflare-worker' },
    { hostname: 'hiko.example.com' },
    { hostname: 'go.example.com', basePath: '', provider: 'cloudflare-saas' },
  ]) {
    await expect(w.run(addDomain({ ...input, ...change }, 'hiko.example.com'))).rejects.toBeDefined()
  }
  expect((await w.connect('/go/')).basePath).toBe('/go')
})

it('routes by hostname and exact prefix, preserves tenant isolation, and fails closed on invalid paths and disabled links', async () => {
  const a = await workspace('a'),
    b = await workspace('b')
  const first = await a.ready('/go'),
    second = await b.ready('/r')
  const input = { domainId: first.id, slug: 'abc', destination: 'https://example.org/first' }
  const link = await a.run(saveLink(input))
  await b.run(saveLink({ domainId: second.id, slug: 'abc', destination: 'https://example.org/second' }))
  await expect(b.run(saveLink(input))).rejects.toThrow('verified domain')
  expect(shortUrl(link)).toBe('https://site.example.com/go/abc')
  const redirect = await request('/go/ABC?utm_source=check')
  expect(redirect.status).toBe(302)
  expect(redirect.headers.get('location')).toBe(`${input.destination}?utm_source=check`)
  expect((await request('/r/abc')).headers.get('location')).toBe('https://example.org/second')
  expect((await request('/go/abc', 'HEAD')).status).toBe(302)
  expect((await request('/go/abc', 'POST')).status).toBe(405)
  expect(await (await request('/go/.well-known/hiko-domain')).text()).toBe(first.ownershipToken)
  for (const path of [
    '/abc',
    '/gopher/abc',
    '/go',
    '/go/',
    '/Go/abc',
    '/go/abc/extra',
    '/go/%2Fabc',
    '/go/%',
    '/go/api/auth/get-session',
    '/.well-known/hiko-domain',
  ])
    expect((await request(path)).status).toBe(404)
  await a.run(bulkLinks([link.id], 'archive'))
  const gone = await request('/go/abc')
  expect(gone.status).toBe(410)
  expect(gone.headers.get('content-type')).toContain('text/html')
  await a.db.update(domain).set({ providerStatus: 'pending' }).where(eq(domain.id, first.id))
  await expect(a.run(saveLink({ ...input, slug: 'new' }))).rejects.toThrow('verified domain')
})

it('round-trips path prefixes and imports rows without a prefix into whole-host connections', async () => {
  const a = await workspace('a')
  const route = await a.ready('/go')
  const created = await a.run(
    saveLink({ domainId: route.id, slug: 'abc', destination: 'https://example.org/path' }),
  )
  const exported = await a.run(exportLinks({}))
  expect(exported).toMatchObject({ links: [{ basePath: '/go', archived: false }] })
  await a.run(deleteLink(created.id))
  expect((await a.run(importLinks(exported.links, true)))[0]).toMatchObject({
    ok: true,
    label: `${route.hostname}/go/abc`,
  })
  expect((await a.run(importLinks(exported.links, false)))[0].ok).toBe(true)
  const bare = [{ hostname: route.hostname, slug: 'bare', destination: 'https://example.org/bare' }]
  expect((await a.run(importLinks(bare, false)))[0].ok).toBe(false)
  const root = await a.run(
    addDomain({ hostname: 'go.example.com', provider: 'cloudflare-worker' }, 'hiko.example.com'),
  )
  await a.db
    .update(domain)
    .set({ providerStatus: 'active', dnsStatus: 'active', tlsStatus: 'active' })
    .where(eq(domain.id, root.id))
  bare[0].hostname = root.hostname
  expect((await a.run(importLinks(bare, false)))[0].ok).toBe(true)
})
