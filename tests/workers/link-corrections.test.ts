import { env } from 'cloudflare:workers'
import { Effect, Layer } from 'effect'
import { eq } from 'drizzle-orm'
import { expect, it, vi } from 'vitest'
import { createDb } from '@/server/db.server'
import { Actor } from '@/modules/auth/actor.server'
import { user } from '@/modules/auth/auth.table'
import { domain } from '@/modules/domains/domain.table'
import { domainRepositoryD1 } from '@/modules/domains/domain.repository.server'
import { audit } from '@/modules/audit/audit.table'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { linkRepositoryD1 } from '@/modules/links/link-repository.d1.server'
import { checkSlug } from '@/modules/links/check-slug.server'
import { saveLink } from '@/modules/links/save-link.server'
import { bulkLinks } from '@/modules/links/bulk-links.server'
import { randomSlug } from '@/modules/links/random-slug'
import { seedOrganization } from './seed-organization'

vi.mock('@/modules/links/random-slug', () => ({ randomSlug: vi.fn(() => 'random1') }))

const db = () => createDb(env.DB)
const layers = () => Layer.merge(linkRepositoryD1(env.DB), domainRepositoryD1(db()))
const setup = async (id: string) => {
  const person = {
    id,
    name: id,
    email: `${id}@example.com`,
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await db().insert(user).values(person)
  const organizationId = await seedOrganization(db(), person)
  const domainId = `domain-${id}`
  await db()
    .insert(domain)
    .values({
      id: domainId,
      organizationId,
      hostname: `${id}.example.com`,
      provider: 'cloudflare-worker',
      ownershipToken: 'test',
      ownershipVerified: true,
      dnsStatus: 'active',
      tlsStatus: 'active',
      providerStatus: 'active',
      enabled: true,
      createdAt: Date.now(),
      nextCheckAt: Date.now(),
    })
  const actor = {
    type: 'user' as const,
    id,
    userId: id,
    name: id,
    organizationId,
    role: 'owner' as const,
    scopes: null,
    instanceAdmin: false,
  }
  const run = <A, E>(effect: Effect.Effect<A, E, Actor | Layer.Success<ReturnType<typeof layers>>>) =>
    Effect.runPromise(effect.pipe(Effect.provideService(Actor, actor), Effect.provide(layers())))
  return { domainId, organizationId, run }
}

it('does not reveal short-code occupancy on another organization’s domain', async () => {
  const own = await setup('own'),
    foreign = await setup('foreign')
  await foreign.run(
    saveLink({ domainId: foreign.domainId, slug: 'private', destination: 'https://example.org' }),
  )
  for (const slug of ['private', 'unused'])
    await expect(own.run(checkSlug(foreign.domainId, slug))).rejects.toThrow('Domain not found')
  expect(await own.run(checkSlug(own.domainId, 'private'))).toMatchObject({ available: true })
})

it('preserves version and history when only the order of tags changes', async () => {
  const { domainId, organizationId, run } = await setup('tags')
  const input = { domainId, slug: 'hello', destination: 'https://example.org', tags: ['alpha', 'beta'] }
  const original = await run(saveLink(input))
  const saved = await run(saveLink({ ...input, tags: ['beta', 'alpha'] }, original.id, original.version))
  expect(saved.version).toBe(original.version)
  expect(saved.tags).toEqual(['alpha', 'beta'])
  const history = await db().select().from(audit).where(eq(audit.organizationId, organizationId))
  expect(history.map((entry) => entry.action)).toEqual(['link.created'])
})

it('retries generated short-code collisions without retrying an explicit code', async () => {
  const { domainId, run } = await setup('collision')
  await run(saveLink({ domainId, slug: 'taken', destination: 'https://example.org' }))
  vi.mocked(randomSlug).mockReturnValueOnce('taken').mockReturnValueOnce('fresh')
  const created = await run(saveLink({ domainId, destination: 'https://example.org' }))
  expect(created.slug).toBe('fresh')
  await expect(
    run(saveLink({ domainId, slug: 'taken', destination: 'https://example.org' })),
  ).rejects.toThrow('already used')
  expect(await db().select().from(audit)).toHaveLength(2)
})

it('bounds retries when generated short codes keep colliding', async () => {
  const { domainId, run } = await setup('bounded')
  await run(saveLink({ domainId, slug: 'random1', destination: 'https://example.org' }))
  const before = vi.mocked(randomSlug).mock.calls.length
  await expect(run(saveLink({ domainId, destination: 'https://example.org' }))).rejects.toThrow(
    'already used',
  )
  expect(vi.mocked(randomSlug).mock.calls.length - before).toBe(3)
  expect(await db().select().from(audit)).toHaveLength(1)
})

it('updates 100 links with 20 tags in a bounded D1 batch and removes those tags', async () => {
  const { domainId, run } = await setup('bulk')
  const created = await Promise.all(
    Array.from({ length: 100 }, (_, i) =>
      run(saveLink({ domainId, slug: `link-${i}`, destination: 'https://example.org' })),
    ),
  )
  const tags = Array.from({ length: 20 }, (_, i) => `tag-${i}`)
  const batch = vi.spyOn(env.DB, 'batch')
  try {
    const tagged = await run(
      bulkLinks(
        created.map((item) => item.id),
        'tag',
        tags,
      ),
    )
    expect(tagged.every((item) => item.ok && item.item?.tags.length === 20)).toBe(true)
    expect(Math.max(...batch.mock.calls.map(([statements]) => statements.length))).toBeLessThan(1000)
    const records = await run(
      Effect.flatMap(LinkRepository, (repo) =>
        repo.getMany(
          created[0].organizationId,
          created.map((item) => item.id),
        ),
      ),
    )
    expect(records).toHaveLength(100)
    expect(records.every((item) => item.tags.length === 20)).toBe(true)
    const untagged = await run(
      bulkLinks(
        created.map((item) => item.id),
        'untag',
        tags,
      ),
    )
    expect(untagged.every((item) => item.ok && item.item?.tags.length === 0)).toBe(true)
  } finally {
    batch.mockRestore()
  }
})
