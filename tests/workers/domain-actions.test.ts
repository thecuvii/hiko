import { env } from 'cloudflare:workers'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context, Effect, Layer } from 'effect'
import { eq } from 'drizzle-orm'
import { createDb } from '@/server/db.server'
import { AppError } from '@/server/app-error'
import { Actor } from '@/modules/auth/actor.server'
import { systemActor } from '@/modules/audit/system-actor'
import { audit } from '@/modules/audit/audit.table'
import { organization } from '@/modules/organizations/organization.table'
import { domain } from '@/modules/domains/domain.table'
import { DomainRepository, domainRepositoryD1 } from '@/modules/domains/domain.repository.server'
import type { Domain } from '@/modules/domains/domain.repository.server'
import { DomainProvider } from '@/modules/domains/domain-provider.server'
import { changeDomain } from '@/modules/domains/change-domain.server'
import { reconcileDomain } from '@/modules/domains/reconcile-domain.server'
import { retryDomainDeletions } from '@/modules/domains/retry-domain-deletions.server'
import { domainView } from '@/modules/domains/domain-view'

afterEach(() => vi.restoreAllMocks())
const db = () => createDb(env.DB)
const org = 'domain-actions'
const owner = {
  type: 'user' as const,
  id: 'owner',
  name: 'Owner',
  userId: 'owner',
  organizationId: org,
  role: 'owner' as const,
  scopes: null,
  instanceAdmin: false,
}
const unusedProvider = Layer.succeed(DomainProvider, {
  available: [],
  findZone: () => Effect.die('Unexpected provider call'),
  inspect: () => Effect.die('Unexpected provider call'),
  remove: () => Effect.die('Unexpected provider call'),
})
const run = <A, E>(effect: Effect.Effect<A, E, DomainRepository | Actor | DomainProvider>) =>
  Effect.runPromise(
    effect.pipe(
      Effect.provideService(Actor, owner),
      Effect.provide(Layer.merge(domainRepositoryD1(db()), unusedProvider)),
    ),
  )
const repository = <A, E>(
  use: (repo: Context.Service.Shape<typeof DomainRepository>) => Effect.Effect<A, E>,
) => run(Effect.flatMap(DomainRepository, use))
const seed = async (patches: Array<Partial<Domain> & { id: string }>) => {
  await db().insert(organization).values({
    id: org,
    name: 'Domain actions',
    slug: org,
    createdAt: new Date(),
  })
  await db()
    .insert(domain)
    .values(
      patches.map((patch, index) => ({
        organizationId: org,
        hostname: `${patch.id}.example.com`,
        provider: 'cloudflare-worker' as const,
        ownershipToken: 'proof',
        ownershipVerified: true,
        dnsStatus: 'active',
        tlsStatus: 'active',
        providerStatus: 'active',
        enabled: true,
        isDefault: false,
        createdAt: index,
        nextCheckAt: 0,
        ...patch,
      })),
    )
}
const get = async (id: string) => (await db().select().from(domain).where(eq(domain.id, id)).get())!
const provider = (remove: Context.Service.Shape<typeof DomainProvider>['remove'] = () => Effect.void) =>
  Layer.succeed(DomainProvider, {
    available: ['cloudflare-worker', 'cloudflare-route'],
    findZone: () => Effect.succeed('zone'),
    inspect: (record) => Effect.succeed({ ...record, lastError: null }),
    remove,
  })

describe('domain actions in D1', () => {
  it('checks stored provider readiness when choosing the default and preserves another default', async () => {
    await seed([{ id: 'target' }, { id: 'fallback', isDefault: true }])
    const stale = await get('target')
    await db().update(domain).set({ providerStatus: 'error' }).where(eq(domain.id, 'target'))
    expect(
      await repository((repo) =>
        repo.update({ ...stale, isDefault: true }, systemActor, 'domain.made_default'),
      ),
    ).toBe(false)
    expect(await get('fallback')).toMatchObject({ isDefault: true })
    expect(await db().select().from(audit)).toHaveLength(0)
  })

  it('writes only the action’s flags when a stale resume follows a default change', async () => {
    await seed([{ id: 'target', isDefault: true }, { id: 'new-default' }])
    const stale = await get('target')
    await run(changeDomain('new-default', 'default'))
    await repository((repo) => repo.update(stale, systemActor, 'domain.resumed'))
    expect(await get('target')).toMatchObject({ enabled: true, isDefault: false })
    expect(await get('new-default')).toMatchObject({ isDefault: true })
  })

  it('records cleanup failures, hands off the default and backs off without starving other deletions', async () => {
    let now = 1_000_000
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    await seed([{ id: 'failed', isDefault: true }, { id: 'fallback' }])
    const removal = vi.fn((record: Domain) =>
      record.id === 'failed'
        ? Effect.fail(
            new AppError({ code: 'DOMAIN_PROVIDER_FAILED', message: 'Cleanup failed.', status: 502 }),
          )
        : Effect.void,
    )
    const fail = () => run(changeDomain('failed', 'delete').pipe(Effect.provide(provider(removal))))
    await expect(fail()).rejects.toThrow('Cleanup failed')
    let failed = await get('failed')
    expect(failed).toMatchObject({
      providerStatus: 'deleting',
      enabled: false,
      isDefault: false,
      lastError: 'DOMAIN_PROVIDER_FAILED',
      lastCheckedAt: now,
      nextCheckAt: now + 300_000,
    })
    expect(await get('fallback')).toMatchObject({ isDefault: true })
    const issue = domainView(failed, 0, { cnameTarget: '', workerName: 'hiko' }).issue!
    expect(issue.cause).toContain('Deletion did not finish')
    expect(issue.fix).toContain('API token')
    expect(issue.fix).toContain('retry deletion')

    // Five new due deletions must progress while the first failure waits for its retry.
    for (let index = 0; index < 5; index++) {
      const id = `cleanup-${index}`
      await db()
        .insert(domain)
        .values({
          ...failed,
          id,
          hostname: `${id}.example.com`,
          lastError: null,
          nextCheckAt: now,
        })
    }
    expect((await repository((repo) => repo.deleting())).map((row) => row.id).sort()).toEqual(
      Array.from({ length: 5 }, (_, index) => `cleanup-${index}`),
    )
    await run(retryDomainDeletions.pipe(Effect.provide(provider(removal))))
    expect((await db().select().from(domain)).map((row) => row.id).sort()).toEqual(['failed', 'fallback'])

    now = failed.nextCheckAt
    await expect(fail()).rejects.toThrow('Cleanup failed')
    failed = await get('failed')
    expect(failed.nextCheckAt - now).toBe(600_000)
    now = failed.nextCheckAt
    await expect(fail()).rejects.toThrow('Cleanup failed')
    expect((await get('failed')).nextCheckAt - now).toBe(1_200_000)
  })

  it('caps deletion backoff at one day and allows a manual retry before it is due', async () => {
    const now = 2_000_000
    vi.spyOn(Date, 'now').mockReturnValue(now)
    await seed([
      {
        id: 'failed',
        enabled: false,
        providerStatus: 'deleting',
        lastError: 'DOMAIN_PROVIDER_FAILED',
        lastCheckedAt: now,
        nextCheckAt: now + 86_400_000,
      },
    ])
    expect(await repository((repo) => repo.deleting())).toEqual([])
    const removal = () =>
      Effect.fail(new AppError({ code: 'DOMAIN_PROVIDER_FAILED', message: 'Cleanup failed.', status: 502 }))
    await expect(
      run(changeDomain('failed', 'delete').pipe(Effect.provide(provider(removal)))),
    ).rejects.toThrow('Cleanup failed')
    expect((await get('failed')).nextCheckAt).toBe(now + 86_400_000)
    await run(changeDomain('failed', 'delete').pipe(Effect.provide(provider())))
    expect(await db().select().from(domain)).toEqual([])
  })

  it('checks ready path routes hourly, pending or failed connections after five minutes', async () => {
    const now = 3_000_000
    vi.spyOn(Date, 'now').mockReturnValue(now)
    await seed([
      {
        id: 'ready',
        provider: 'cloudflare-route',
        basePath: '/go',
        dnsStatus: 'inherited',
        tlsStatus: 'inherited',
      },
      { id: 'pending', provider: 'cloudflare-route', basePath: '/go', providerStatus: 'pending' },
    ])
    await run(reconcileDomain(await get('ready')).pipe(Effect.provide(provider())))
    await run(reconcileDomain(await get('pending')).pipe(Effect.provide(provider())))
    expect((await get('ready')).nextCheckAt).toBe(now + 3_600_000)
    expect((await get('pending')).nextCheckAt).toBe(now + 300_000)
    const failed = Layer.succeed(DomainProvider, {
      available: ['cloudflare-route'],
      findZone: () => Effect.succeed('zone'),
      inspect: () => Effect.fail(new AppError({ code: 'UNAVAILABLE', message: 'Unavailable.', status: 503 })),
      remove: () => Effect.void,
    })
    await run(reconcileDomain(await get('ready')).pipe(Effect.provide(failed)))
    expect(await get('ready')).toMatchObject({ providerStatus: 'active', nextCheckAt: now + 300_000 })
  })

  it('never checks, serves or promotes examples even if their stored statuses look active', async () => {
    await seed([{ id: 'example', provider: 'example' }])
    const record = await get('example')
    expect(await repository((repo) => repo.due())).toEqual([])
    await run(reconcileDomain(record))
    await repository((repo) => repo.ensureDefault(org))
    expect(await get('example')).toMatchObject({ isDefault: false, lastCheckedAt: null })
    expect(domainView(record, 0, { cnameTarget: '', workerName: 'hiko' })).toMatchObject({
      state: 'example',
      serving: false,
    })
    for (const action of ['check', 'enable', 'disable', 'default'] as const)
      await expect(run(changeDomain('example', action))).rejects.toThrow('Example domains')
    // Deletion needs no provider service.
    await run(changeDomain('example', 'delete'))
    expect(await db().select().from(domain)).toEqual([])
  })

  it('explains when an unverified TXT claim expires in the setup instructions', async () => {
    await seed([{ id: 'claim', provider: 'cloudflare-saas', ownershipVerified: false }])
    const view = domainView(await get('claim'), 0, { cnameTarget: 'cname.example.com', workerName: 'hiko' })
    expect(view.steps[0].description).toContain('within 7 days of connecting this domain')
    expect(view.steps[0].description).toContain('removed automatically')
  })
})
