import { env } from 'cloudflare:workers'
import { describe, expect, it } from 'vitest'
import { Deferred, Effect, Layer } from 'effect'
import { and, eq } from 'drizzle-orm'
import { createDb } from '@/server/db.server'
import { Actor } from '@/modules/auth/actor.server'
import type { Role } from '@/modules/organizations/permissions'
import { user } from '@/modules/auth/auth.table'
import { seedOrganization } from './seed-organization'
import { member, inviteLink } from '@/modules/organizations/organization.table'
import { domain, domainOperation } from '@/modules/domains/domain.table'
import { domainRepositoryD1, DomainRepository } from '@/modules/domains/domain.repository.server'
import { DomainProvider } from '@/modules/domains/domain-provider.server'
import { changeDomain } from '@/modules/domains/change-domain.server'
import { reconcileDomain } from '@/modules/domains/reconcile-domain.server'
import { linkRepositoryD1 } from '@/modules/links/link-repository.d1.server'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { deleteLink } from '@/modules/links/delete-link.server'
import { listLinks } from '@/modules/links/list-links.server'
import { saveLink } from '@/modules/links/save-link.server'
import { bulkLinks } from '@/modules/links/bulk-links.server'
import { importLinks } from '@/modules/links/transfer/import-links.server'
import { audit } from '@/modules/audit/audit.table'
import { auditValues } from '@/modules/audit/audit-values'
import { systemActor } from '@/modules/audit/system-actor'
import { AppError } from '@/server/app-error'
import { auditRepositoryD1 } from '@/modules/audit/audit.repository.server'
import { listAudit } from '@/modules/audit/list-audit.server'
import { keyRepositoryD1 } from '@/modules/api-keys/api-key.repository.server'
import { listKeys } from '@/modules/api-keys/list-keys.server'
import { acceptInviteLink } from '@/modules/organizations/accept-invite-link.server'
import { createInviteLink } from '@/modules/organizations/create-invite-link.server'
import { organizationRepositoryD1 } from '@/modules/organizations/organization.repository.server'
import { revokeInviteLink } from '@/modules/organizations/revoke-invite-link.server'

const db = () => createDb(env.DB)
const layers = () =>
  Layer.mergeAll(linkRepositoryD1(env.DB), domainRepositoryD1(db()), organizationRepositoryD1(db()))
const actor = (org: string, role: Role = 'owner') => ({
  type: 'user' as const,
  name: 'Tester',
  id: org.slice('org-'.length),
  userId: org.slice('org-'.length),
  organizationId: org,
  role,
  scopes: null,
  instanceAdmin: false,
})
const run = <A, E>(
  org: string,
  effect: Effect.Effect<A, E, Actor | Layer.Success<ReturnType<typeof layers>>>,
  role: Role = 'owner',
) => Effect.runPromise(effect.pipe(Effect.provideService(Actor, actor(org, role)), Effect.provide(layers())))
const seed = async (id: string) => {
  const account = {
    id,
    name: id,
    email: `${id}@example.com`,
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await db().insert(user).values(account)
  return { account, org: await seedOrganization(db(), account) }
}
const seedDomain = async (org: string, id = crypto.randomUUID()) => {
  await db()
    .insert(domain)
    .values({
      id,
      organizationId: org,
      hostname: `${id}.example.com`,
      provider: 'cloudflare-worker',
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
  return id
}
const input = (domainId: string, slug = 'hello') => ({
  domainId,
  slug,
  destination: 'https://example.org/document',
  tags: ['one'],
  enabled: true,
})

describe('D1 tenant boundaries and concurrency', () => {
  it('scopes reads and writes to membership, and scopes slug uniqueness to a domain', async () => {
    const a = await seed('a'),
      b = await seed('b')
    const d1 = await seedDomain(a.org),
      d2 = await seedDomain(a.org),
      foreign = await seedDomain(b.org)
    const first = await run(a.org, saveLink(input(d1)))
    expect(first.example).toBe(false)
    await run(a.org, saveLink(input(d2)))
    await expect(run(a.org, saveLink(input(d1)))).rejects.toThrow('already')
    await expect(run(a.org, saveLink(input(foreign)))).rejects.toThrow('verified domain')
    await expect(run(b.org, saveLink(input(foreign), first.id, first.version))).rejects.toThrow('not found')
    expect((await run(b.org, listLinks({}))).total).toBe(0)
    await expect(run(b.org, deleteLink(first.id))).rejects.toThrow('not found')
    const listed = await run(a.org, listLinks({}))
    expect(listed.total).toBe(2)
    expect(listed.items.some((item) => item.example)).toBe(false)
  })
  it('rolls back stale edits, preserving tags and audit history', async () => {
    const { org } = await seed('a'),
      domainId = await seedDomain(org)
    const created = await run(org, saveLink(input(domainId)))
    const results = await Promise.allSettled([
      run(org, saveLink({ ...input(domainId), tags: ['winner-a'] }, created.id, 1)),
      run(org, saveLink({ ...input(domainId), tags: ['winner-b'] }, created.id, 1)),
    ])
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1)
    const current = (await run(org, listLinks({}))).items[0]
    expect(current.version).toBe(2)
    expect(current.tags).toHaveLength(1)
    expect(await db().select().from(audit).where(eq(audit.action, 'link.updated'))).toHaveLength(1)
  })
  it.each(['owner', 'admin', 'editor'] as const)('%s can edit links', async (role) => {
    const { org } = await seed(role),
      domainId = await seedDomain(org)
    expect((await run(org, saveLink(input(domainId)), role)).slug).toBe('hello')
  })
  it('viewer cannot edit, and invalid/unsafe URLs are rejected', async () => {
    const { org } = await seed('viewer'),
      domainId = await seedDomain(org)
    await expect(run(org, saveLink(input(domainId)), 'viewer')).rejects.toThrow('permission')
    for (const destination of ['javascript:alert(1)', 'https://user:pass@example.com', 'file:///tmp/a']) {
      await expect(run(org, saveLink({ ...input(domainId), destination }))).rejects.toThrow('destination URL')
    }
  })
  it('promotes the oldest serving domain to default only when none is set', async () => {
    const { org } = await seed('a'),
      first = await seedDomain(org),
      second = await seedDomain(org)
    await db().update(domain).set({ createdAt: 1 }).where(eq(domain.id, first))
    const promote = () =>
      run(
        org,
        Effect.flatMap(DomainRepository, (repo) => repo.ensureDefault(org)),
      )
    await promote()
    const defaults = async () =>
      (await db().select().from(domain).where(eq(domain.organizationId, org)))
        .filter((row) => row.isDefault)
        .map((row) => row.id)
    expect(await defaults()).toEqual([first])
    await db().update(domain).set({ enabled: false, isDefault: false }).where(eq(domain.id, first))
    await promote()
    expect(await defaults()).toEqual([second])
    await promote()
    expect(await defaults()).toEqual([second])
    // A default that stops serving hands the role to a serving domain without being cleared by hand.
    await db().update(domain).set({ enabled: true }).where(eq(domain.id, first))
    await db().update(domain).set({ providerStatus: 'error' }).where(eq(domain.id, second))
    await promote()
    expect(await defaults()).toEqual([first])
  })
  it('deletes a domain together with its links when asked', async () => {
    const { org } = await seed('a'),
      id = await seedDomain(org)
    await run(org, saveLink(input(id)))
    await run(
      org,
      Effect.flatMap(DomainRepository, (repo) => repo.beginRemoval(org, id, true)),
    )
    const [row] = await db().select().from(domain).where(eq(domain.id, id))
    expect(row.providerStatus).toBe('deleting')
    expect((await run(org, listLinks({}))).items).toHaveLength(0)
  })
  it('serializes provisioning and deletion and deletes using the newly persisted provider ID', async () => {
    const { org } = await seed('a'),
      id = await seedDomain(org)
    const stale = (await db().select().from(domain).where(eq(domain.id, id)))[0]
    const entered = await Effect.runPromise(Deferred.make<void>())
    const finish = await Effect.runPromise(Deferred.make<void>())
    let removedId: string | null = null
    const provider = Layer.succeed(DomainProvider, {
      available: ['cloudflare-worker'],
      findZone: () => Effect.succeed('zone'),
      inspect: (record) =>
        Effect.gen(function* () {
          yield* Deferred.succeed(entered, undefined)
          yield* Deferred.await(finish)
          return { ...record, providerId: 'newly-created' }
        }),
      remove: (record) =>
        Effect.sync(() => {
          removedId = record.providerId
        }),
    })
    const checking = run(org, reconcileDomain(stale).pipe(Effect.provide(provider)))
    await Effect.runPromise(Deferred.await(entered))
    try {
      await expect(run(org, changeDomain(id, 'delete').pipe(Effect.provide(provider)))).rejects.toThrow(
        'already running',
      )
    } finally {
      await Effect.runPromise(Deferred.succeed(finish, undefined))
    }
    await checking
    await run(org, changeDomain(id, 'delete').pipe(Effect.provide(provider)))
    expect(removedId).toBe('newly-created')
    expect(await db().select().from(domain).where(eq(domain.id, id))).toHaveLength(0)
    expect(await db().select().from(domainOperation).where(eq(domainOperation.domainId, id))).toHaveLength(0)
  })
  it('keeps serving through transient provider failures and goes offline only on conclusive conflicts', async () => {
    const { org } = await seed('a'),
      id = await seedDomain(org)
    const check = async (code: string) => {
      const record = (await db().select().from(domain).where(eq(domain.id, id)))[0]
      const provider = Layer.succeed(DomainProvider, {
        available: ['cloudflare-worker'],
        findZone: () => Effect.succeed('zone'),
        inspect: () => Effect.fail(new AppError({ code, message: code, status: 502 })),
        remove: () => Effect.void,
      })
      return run(org, reconcileDomain(record).pipe(Effect.provide(provider)))
    }
    expect(await check('DOMAIN_PROVIDER_FAILED')).toMatchObject({
      providerStatus: 'active',
      lastError: 'DOMAIN_PROVIDER_FAILED',
    })
    await run(org, saveLink(input(id)))
    expect(await check('DOMAIN_BOUND_ELSEWHERE')).toMatchObject({ providerStatus: 'error' })
  })
  it('expires unverified external claims without touching verified or busy connections', async () => {
    const { org } = await seed('a')
    const claim = (id: string, ownershipVerified = false) =>
      db()
        .insert(domain)
        .values({
          id,
          organizationId: org,
          hostname: `${id}.example.com`,
          provider: 'cloudflare-saas',
          ownershipToken: 'proof',
          ownershipVerified,
          nextCheckAt: 0,
          createdAt: 1,
        })
    await claim('stale')
    await claim('verified', true)
    await claim('busy')
    await db()
      .insert(domainOperation)
      .values({ domainId: 'busy', token: 'running', expiresAt: Date.now() + 60_000 })
    expect(
      await run(
        org,
        Effect.flatMap(DomainRepository, (repo) => repo.expireClaims(Date.now())),
      ),
    ).toBe(1)
    expect((await db().select().from(domain)).map((row) => row.id).sort()).toEqual(['busy', 'verified'])
    expect(await db().select().from(audit).where(eq(audit.action, 'domain.expired'))).toHaveLength(1)
  })
  it('keeps omitted optional fields when updating a link', async () => {
    const { org } = await seed('a'),
      domainId = await seedDomain(org)
    const created = await run(
      org,
      saveLink({ ...input(domainId), title: 'Title', expiresAt: Date.now() + 60_000 }),
    )
    const updated = await run(
      org,
      saveLink({ domainId, destination: 'https://example.org/next' }, created.id, created.version),
    )
    expect(updated).toMatchObject({
      slug: 'hello',
      title: 'Title',
      tags: ['one'],
      expiresAt: created.expiresAt,
      destination: 'https://example.org/next',
    })
    const cleared = await run(
      org,
      saveLink(
        { domainId, destination: updated.destination, tags: [], expiresAt: null },
        updated.id,
        updated.version,
      ),
    )
    expect(cleared).toMatchObject({ tags: [], expiresAt: null, title: 'Title' })
  })
  it('exports pages larger than the D1 bound-parameter limit with their tags', async () => {
    const { org } = await seed('a'),
      domainId = await seedDomain(org)
    await Promise.all(
      Array.from({ length: 130 }, (_, index) => run(org, saveLink(input(domainId, `link-${index}`)))),
    )
    const page = await run(
      org,
      Effect.flatMap(LinkRepository, (repo) => repo.exportPage(org, {})),
    )
    expect(page.items).toHaveLength(130)
    expect(page.items.every((item) => item.tags.join() === 'one')).toBe(true)
  })
  it('matches search terms literally and tags case-insensitively', async () => {
    const { org } = await seed('a'),
      domainId = await seedDomain(org)
    const saved = await run(
      org,
      saveLink({ ...input(domainId, 'percent'), title: '100% off', tags: [' Docs', 'docs'] }),
    )
    expect(saved.tags).toEqual(['docs'])
    await run(org, saveLink({ ...input(domainId, 'plain'), title: '1000 items' }))
    expect((await run(org, listLinks({ search: '0%' }))).items.map((item) => item.slug)).toEqual(['percent'])
    expect((await run(org, listLinks({ tags: ['docs'] }))).total).toBe(1)
  })
  it('leaves links already in the requested bulk state untouched and hides archived links', async () => {
    const { org } = await seed('a'),
      domainId = await seedDomain(org)
    const created = await run(org, saveLink(input(domainId)))
    expect((await run(org, bulkLinks([created.id], 'restore')))[0]).toMatchObject({
      ok: true,
      item: { version: 1 },
    })
    expect((await run(org, bulkLinks([created.id], 'tag', ['One'])))[0]).toMatchObject({
      ok: true,
      item: { version: 1, tags: ['one'] },
    })
    await run(org, bulkLinks([created.id], 'archive'))
    expect((await run(org, listLinks({}))).total).toBe(0)
    expect((await run(org, listLinks({ status: 'archived' }))).total).toBe(1)
  })
  it('keeps the version when saving without changes and records the changed fields', async () => {
    const { org } = await seed('a'),
      domainId = await seedDomain(org)
    const created = await run(org, saveLink(input(domainId)))
    expect(await run(org, saveLink(input(domainId), created.id, 1))).toMatchObject({ version: 1 })
    await run(org, saveLink({ ...input(domainId), title: 'Renamed' }, created.id, 1))
    const history = await run(
      org,
      listAudit({ category: 'link', target: created.id }).pipe(Effect.provide(auditRepositoryD1(db()))),
    )
    expect(history.items.map((entry) => [entry.action, entry.details.changes])).toEqual([
      ['link.updated', ['title']],
      ['link.created', undefined],
    ])
    expect(created.createdBy).toMatchObject({ type: 'user', name: 'Tester' })
  })
  it('recovers expired provider leases without letting an old holder release a new lease', async () => {
    const { org } = await seed('a'),
      id = await seedDomain(org)
    const acquire = (token: string) =>
      run(
        org,
        Effect.flatMap(DomainRepository, (repo) => repo.acquireOperation(org, id, token)),
      )
    expect(await acquire('first')).toBe(true)
    expect(await acquire('second')).toBe(false)
    await db()
      .update(domainOperation)
      .set({ expiresAt: Date.now() - 1 })
      .where(eq(domainOperation.domainId, id))
    expect(await acquire('second')).toBe(true)
    await run(
      org,
      Effect.flatMap(DomainRepository, (repo) => repo.releaseOperation(id, 'first')),
    )
    expect(await acquire('third')).toBe(false)
  })
  it('reports partial import failures per row without guessing foreign domains', async () => {
    const { org } = await seed('a'),
      domainId = await seedDomain(org)
    const result = await run(
      org,
      importLinks(
        [
          { ...input(domainId), hostname: `${domainId}.example.com` },
          { ...input(domainId, 'other'), hostname: 'foreign.example.com' },
          { ...input(domainId), hostname: `${domainId}.example.com` },
        ],
        false,
      ),
    )
    expect(result.map((row) => row.ok)).toEqual([true, false, false])
    expect((await run(org, listLinks({}))).total).toBe(1)
  })
  it('applies bulk changes and deletions to many links at once and reports each one', async () => {
    const { org } = await seed('a'),
      domainId = await seedDomain(org)
    const links = [
      await run(org, saveLink(input(domainId, 'one'))),
      await run(org, saveLink(input(domainId, 'two'))),
      await run(org, saveLink(input(domainId, 'three'))),
    ]
    const archived = await run(org, bulkLinks([...links.map((link) => link.id), 'missing'], 'archive'))
    expect(archived.map((outcome) => outcome.ok && outcome.item?.version)).toEqual([2, 2, 2, false])
    const removed = await run(org, bulkLinks([links[0].id, links[1].id, 'missing'], 'delete'))
    expect(removed.map((outcome) => outcome.ok)).toEqual([true, true, false])
    expect((await run(org, listLinks({ status: 'archived' }))).items.map((link) => link.slug)).toEqual([
      'three',
    ])
    const history = await run(
      org,
      listAudit({ category: 'link' }).pipe(Effect.provide(auditRepositoryD1(db()))),
    )
    expect(history.items.filter((entry) => entry.action === 'link.archived')).toHaveLength(3)
    expect(history.items.filter((entry) => entry.action === 'link.deleted')).toHaveLength(2)
  })
  it('checks short codes once per domain and claims them in file order, also in dry runs', async () => {
    const { org } = await seed('a'),
      domainId = await seedDomain(org)
    await run(org, saveLink(input(domainId, 'taken')))
    const rows = ['taken', 'fresh', 'fresh', 'other'].map((slug) => ({
      ...input(domainId, slug),
      hostname: `${domainId}.example.com`,
    }))
    const preview = await run(org, importLinks(rows, true))
    expect(preview.map((row) => row.ok)).toEqual([false, true, false, true])
    expect((await run(org, listLinks({}))).total).toBe(1)
    const imported = await run(org, importLinks(rows, false))
    expect(imported.map((row) => row.ok && row.item?.version)).toEqual([false, 1, false, 1])
    expect((await run(org, listLinks({}))).total).toBe(3)
  })
})

describe('invitation links', () => {
  it('joins once, preserves an existing role, and rejects revoked and expired tokens', async () => {
    const a = await seed('a'),
      b = await seed('b')
    const { token } = await run(a.org, createInviteLink({ role: 'editor', days: 7 }))
    await Effect.runPromise(acceptInviteLink('b', token).pipe(Effect.provide(layers())))
    const scope = and(eq(member.organizationId, a.org), eq(member.userId, b.account.id))
    expect((await db().select().from(member).where(scope))[0].role).toBe('editor')
    await db().update(member).set({ role: 'admin' }).where(scope)
    await Effect.runPromise(acceptInviteLink('b', token).pipe(Effect.provide(layers())))
    expect((await db().select().from(member).where(scope))[0].role).toBe('admin')
    const invite = (await db().select().from(inviteLink))[0]
    await run(a.org, revokeInviteLink(invite.id))
    await expect(
      Effect.runPromise(acceptInviteLink('b', token).pipe(Effect.provide(layers()))),
    ).rejects.toThrow('revoked')
    const expired = await run(a.org, createInviteLink({ role: 'viewer', days: 1 }))
    await db().update(inviteLink).set({ expiresAt: 1 })
    await expect(
      Effect.runPromise(acceptInviteLink('b', expired.token).pipe(Effect.provide(layers()))),
    ).rejects.toThrow('expired')
  })
})

describe('management reads', () => {
  it('stores actor names, filters by category and restricts keys and audit to administrators', async () => {
    const { org } = await seed('a')
    await db()
      .insert(audit)
      .values(auditValues(org, systemActor, 'domain.expired', { id: 'domain', label: 'go.example.com' }))
    const management = Layer.mergeAll(auditRepositoryD1(db()), keyRepositoryD1(db()))
    const entries = await run(org, listAudit({}).pipe(Effect.provide(management)))
    expect(entries.items.map((entry) => entry.actorName)).toContain('Hiko')
    expect(
      (await run(org, listAudit({ category: 'domain' }).pipe(Effect.provide(management)))).items,
    ).toHaveLength(1)
    await expect(run(org, listAudit({}).pipe(Effect.provide(management)), 'editor')).rejects.toThrow(
      'permission',
    )
    await expect(run(org, listKeys.pipe(Effect.provide(management)), 'editor')).rejects.toThrow('permission')
  })
})

describe('invite link authority', () => {
  it('rejects links whose creator can no longer manage members, and unknown revocations', async () => {
    const a = await seed('a'),
      b = await seed('b'),
      c = await seed('c')
    const { token } = await run(a.org, createInviteLink({ role: 'viewer', days: 7 }))
    await db().insert(member).values({
      id: 'second-owner',
      userId: b.account.id,
      organizationId: a.org,
      role: 'owner',
      createdAt: new Date(),
    })
    await db().update(member).set({ role: 'editor' }).where(eq(member.id, a.org))
    await expect(
      Effect.runPromise(acceptInviteLink(c.account.id, token).pipe(Effect.provide(layers()))),
    ).rejects.toThrow('no longer available')
    await expect(run(b.org, revokeInviteLink('missing'))).rejects.toThrow('not found')
  })
})
