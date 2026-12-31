import { env } from 'cloudflare:workers'
import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { eq } from 'drizzle-orm'
import { Effect } from 'effect'
import { expect, it, vi } from 'vitest'
import type { AppError } from '@/server/app-error'
import { createDb } from '@/server/db.server'
import { handleRequest } from '@/server/request.server'
import { runEffect } from '@/server/run-effect.server'
import { serviceLayers, type Services } from '@/server/service-layers.server'
import { audit } from '@/modules/audit/audit.table'
import { Actor } from '@/modules/auth/actor.server'
import { user } from '@/modules/auth/auth.table'
import { domain } from '@/modules/domains/domain.table'
import { bulkLinks } from '@/modules/links/bulk-links.server'
import { link } from '@/modules/links/link.table'
import { saveLink } from '@/modules/links/save-link.server'
import { seedOrganization } from './seed-organization'

vi.mock('@tanstack/react-start/server', () => ({ getRequest: vi.fn() }))

const hostname = 'preview.example.com'
const preview = {
  title: '  Public launch  ',
  description: '  A public description  ',
  image: 'https://images.example/card.png?size=large',
}

async function fixture() {
  const db = createDb(env.DB)
  const account = {
    id: 'preview-owner',
    name: 'Preview owner',
    email: 'preview@example.com',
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
    basePath: '',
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
  const actor = {
    type: 'user' as const,
    name: account.name,
    id: account.id,
    userId: account.id,
    organizationId,
    role: 'owner' as const,
    scopes: null,
    instanceAdmin: false,
  }
  const run = <A>(effect: Effect.Effect<A, AppError, Actor | Services>) =>
    runEffect(effect.pipe(Effect.provideService(Actor, actor), Effect.provide(serviceLayers(env))))
  const created = await run(
    saveLink({
      domainId,
      slug: 'go',
      destination: 'https://destination.example/internal?fixed=yes',
      title: 'Internal title must not leak',
      note: 'Internal note must not leak',
      preview,
    }),
  )
  return { db, organizationId, domainId, run, created }
}

async function visit(host = hostname, path = '/go', init: RequestInit = {}, bindings: Cloudflare.Env = env) {
  const context = createExecutionContext()
  const render = vi.fn(async () => new Response('management assets'))
  const response = await handleRequest(new Request(`https://${host}${path}`, init), bindings, context, render)
  await waitOnExecutionContext(context)
  return { response, render }
}

it('persists canonical previews, preserves omission, clears null, audits changes, and keeps no-op/bulk versions', async () => {
  const { db, domainId, organizationId, run, created } = await fixture()
  expect(created.preview).toEqual({
    title: 'Public launch',
    description: 'A public description',
    image: preview.image,
  })
  const [stored] = await db.select().from(link).where(eq(link.id, created.id))
  expect(stored.preview).toEqual(created.preview)

  const preserved = await run(
    saveLink({ domainId, slug: 'go', destination: created.destination }, created.id, created.version),
  )
  expect(preserved.preview).toEqual(created.preview)
  expect(preserved.version).toBe(created.version)
  const bulkNoOp = await run(bulkLinks([created.id], 'untag', ['missing']))
  expect(bulkNoOp[0]).toMatchObject({
    ok: true,
    item: { version: created.version, preview: created.preview },
  })
  const tagged = await run(bulkLinks([created.id], 'tag', ['launch']))
  expect(tagged[0]).toMatchObject({
    ok: true,
    item: { version: created.version + 1, preview: created.preview, tags: ['launch'] },
  })

  const cleared = await run(
    saveLink(
      { domainId, slug: 'go', destination: created.destination, preview: null },
      created.id,
      created.version + 1,
    ),
  )
  expect(cleared).toMatchObject({ preview: null, version: created.version + 2 })
  const entries = await db.select().from(audit).where(eq(audit.organizationId, organizationId))
  expect(entries.at(-1)).toMatchObject({ action: 'link.updated', details: { changes: ['preview'] } })
  const archived = await run(bulkLinks([created.id], 'archive'))
  expect(archived[0]).toMatchObject({ ok: true, item: { preview: null, version: cleared.version + 1 } })
})

it('enforces preview boundaries and organization ownership at real write boundaries', async () => {
  const { db, domainId, run } = await fixture()
  const base = { domainId, destination: 'https://destination.example' }
  const valid = await run(
    saveLink({
      ...base,
      slug: 'limits',
      preview: {
        title: 'x'.repeat(200),
        description: 'y'.repeat(500),
        image: `https://images.example/${'é'.repeat(600)}${'z'.repeat(473)}`,
      },
    }),
  )
  expect(valid.preview?.title).toHaveLength(200)
  expect(valid.preview?.image).toHaveLength(4096)
  expect(valid.preview?.image).toBe(`https://images.example/${'%C3%A9'.repeat(600)}${'z'.repeat(473)}`)
  for (const [slug, candidate] of [
    ['empty', { title: '   ', description: '', image: null }],
    ['title-long', { title: 'x'.repeat(201), description: '', image: null }],
    ['description-long', { title: 'ok', description: 'x'.repeat(501), image: null }],
    ['image-long', { title: 'ok', description: '', image: `https://images.example/${'z'.repeat(4074)}` }],
    [
      'image-encoded-long',
      { title: 'ok', description: '', image: `https://images.example/${'é'.repeat(600)}${'z'.repeat(474)}` },
    ],
    ['javascript', { title: 'ok', description: '', image: 'javascript:alert(1)' }],
    ['credentials', { title: 'ok', description: '', image: 'https://user:pass@images.example/a' }],
  ] as const)
    await expect(run(saveLink({ ...base, slug, preview: candidate }))).rejects.toThrow()

  const foreign = {
    id: 'preview-foreign',
    name: 'Foreign',
    email: 'foreign-preview@example.com',
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await db.insert(user).values(foreign)
  const foreignOrganizationId = await seedOrganization(db, foreign)
  const foreignRun = <A>(effect: Effect.Effect<A, AppError, Actor | Services>) =>
    runEffect(
      effect.pipe(
        Effect.provideService(Actor, {
          type: 'user',
          name: foreign.name,
          id: foreign.id,
          userId: foreign.id,
          organizationId: foreignOrganizationId,
          role: 'owner',
          scopes: null,
          instanceAdmin: false,
        }),
        Effect.provide(serviceLayers(env)),
      ),
    )
  await expect(foreignRun(saveLink({ ...base, slug: 'foreign', preview }))).rejects.toThrow()
})

it('serves escaped, query-free previews to representative unfurlers, counted as preview traffic, without management rendering', async () => {
  const { run, created, domainId } = await fixture()
  const injected = await run(
    saveLink(
      {
        domainId,
        slug: 'go',
        destination: created.destination,
        preview: {
          title: '<script> & "title"',
          description: "'description' </meta>",
          image: 'https://images.example/card.png?a=1&b=2',
        },
      },
      created.id,
      created.version,
    ),
  )
  expect(injected.preview).not.toBeNull()
  const agents = [
    'Twitterbot/1.0',
    'facebookexternalhit/1.1',
    'Slackbot-LinkExpanding 1.0',
    'Mozilla/5.0 (compatible; Discordbot/2.0)',
    'WhatsApp/2.23.20 A',
    'Pinterestbot/1.0 (+https://www.pinterest.com/bot.html)',
  ]
  for (const userAgent of agents) {
    const writeDataPoint = vi.fn()
    const bindings = { ...env, ANALYTICS: { writeDataPoint } as Cloudflare.Env['ANALYTICS'] }
    const { response, render } = await visit(
      hostname,
      '/go?secret=visitor&secret=again',
      { headers: { 'user-agent': userAgent } },
      bindings,
    )
    expect(response.status).toBe(200)
    expect(response.headers.get('content-security-policy')).toContain("default-src 'none'")
    expect(response.headers.get('cache-control')).toContain('no-store')
    expect(response.headers.get('x-robots-tag')).toBe('noindex')
    const html = await response.text()
    expect(html).toContain('&lt;script&gt; &amp; &quot;title&quot;')
    expect(html).toContain('https://preview.example.com/go')
    expect(html).not.toContain('secret=')
    expect(html).not.toContain('destination.example')
    expect(html).not.toContain('Internal title')
    expect(html).not.toContain('Internal note')
    expect(html).not.toContain('management assets')
    expect(render).not.toHaveBeenCalled()
    expect(writeDataPoint).toHaveBeenCalledTimes(1)
    expect(writeDataPoint.mock.calls[0][0].blobs).toContain('preview')
  }
})

it('returns an empty HEAD preview and a summary card without an image or waitUntil work', async () => {
  const { run, created, domainId } = await fixture()
  await run(
    saveLink(
      {
        domainId,
        slug: 'go',
        destination: created.destination,
        preview: { title: 'No image', description: '', image: null },
      },
      created.id,
      created.version,
    ),
  )
  const waitUntil = vi.fn()
  const response = await handleRequest(
    new Request(`https://${hostname}/go`, { method: 'HEAD', headers: { 'user-agent': 'Twitterbot/1.0' } }),
    env,
    { waitUntil },
    async () => new Response('management'),
  )
  expect(response.status).toBe(200)
  expect(await response.text()).toBe('')
  expect(response.headers.get('cache-control')).toContain('no-store')
  expect(waitUntil).not.toHaveBeenCalled()
  const get = (await visit(hostname, '/go', { headers: { 'user-agent': 'Twitterbot/1.0' } })).response
  const html = await get.text()
  expect(html).toContain('name="twitter:card" content="summary"')
  expect(html).not.toContain('og:image')
  expect(html).not.toContain('twitter:image')
})

it('preserves redirects for browsers, other crawlers and links without previews', async () => {
  const { run, domainId } = await fixture()
  await run(saveLink({ domainId, slug: 'plain', destination: 'https://plain.example/base?fixed=yes' }))
  for (const [path, userAgent] of [
    ['/go?campaign=one&campaign=two', 'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile Safari'],
    ['/go?campaign=whatsapp', 'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile Safari/604.1 WhatsApp/2.0'],
    [
      '/go?campaign=pinterest',
      'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile Safari/604.1 Pinterest/12.0',
    ],
    ['/go?campaign=google', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'],
    ['/plain?campaign=no-preview', 'Twitterbot/1.0'],
  ]) {
    const response = (await visit(hostname, path, { headers: { 'user-agent': userAgent } })).response
    expect(response.status).toBe(302)
    expect(response.headers.get('location')).toContain('campaign=')
  }
})

it('never bypasses protected, expired, archived, unknown, disabled or example link isolation', async () => {
  const { db, run, created, domainId } = await fixture()
  const crawler = { headers: { 'user-agent': 'facebookexternalhit/1.1' } }
  const protectedLink = await run(
    saveLink({
      domainId,
      slug: 'protected',
      destination: created.destination,
      password: 'preview-password',
      preview,
    }),
  )
  const challenged = (await visit(hostname, '/protected?password=preview-password', crawler)).response
  expect(challenged.status).toBe(401)
  const challengeHtml = await challenged.text()
  expect(challengeHtml).not.toContain('Public launch')
  expect(challengeHtml).not.toContain('destination.example')
  const unlocked = (
    await visit(hostname, '/protected', {
      method: 'POST',
      headers: { origin: `https://${hostname}`, 'content-type': 'application/x-www-form-urlencoded' },
      body: 'password=preview-password',
    })
  ).response
  expect(unlocked.status).toBe(303)
  const cookie = unlocked.headers.get('set-cookie')!.split(';')[0]
  const authenticated = (
    await visit(hostname, '/protected', {
      headers: { 'user-agent': 'Twitterbot/1.0', cookie },
    })
  ).response
  expect(authenticated.status).toBe(302)
  const expired = await run(
    saveLink({ domainId, slug: 'expired', destination: created.destination, expiresAt: 1, preview }),
  )
  expect((await visit(hostname, '/expired', crawler)).response.status).toBe(410)
  const archived = await run(
    saveLink({ domainId, slug: 'archived', destination: created.destination, preview }),
  )
  await run(bulkLinks([archived.id], 'archive'))
  expect((await visit(hostname, '/archived', crawler)).response.status).toBe(410)
  expect((await visit(hostname, '/unknown', crawler)).response.status).toBe(404)

  await db.update(domain).set({ enabled: false }).where(eq(domain.id, domainId))
  expect((await visit(hostname, '/go', crawler)).response.status).toBe(404)
  await db.update(domain).set({ enabled: true }).where(eq(domain.id, domainId))
  const exampleDomainId = crypto.randomUUID()
  await db.insert(domain).values({
    id: exampleDomainId,
    organizationId: created.organizationId,
    hostname: 'example-preview.invalid',
    provider: 'example',
    ownershipToken: 'proof',
    ownershipVerified: true,
    dnsStatus: 'active',
    tlsStatus: 'active',
    providerStatus: 'active',
    enabled: true,
    isDefault: false,
    nextCheckAt: Date.now(),
    createdAt: Date.now(),
  })
  await db.insert(link).values({
    id: 'preview-example',
    organizationId: created.organizationId,
    domainId: exampleDomainId,
    slug: 'go',
    destination: 'https://never.example',
    preview,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  })
  expect((await visit('example-preview.invalid', '/go', crawler)).response.status).toBe(404)
  expect(protectedLink.passwordProtected).toBe(true)
  expect(expired.expiresAt).toBe(1)
})
