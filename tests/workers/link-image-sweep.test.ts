import { env } from 'cloudflare:workers'
import { Effect } from 'effect'
import { expect, it } from 'vitest'
import { user } from '@/modules/auth/auth.table'
import { linkImageObject } from '@/modules/links/link-image-object.table'
import { OrganizationRepository } from '@/modules/organizations/organization.repository.server'
import { createDb } from '@/server/db.server'
import { serviceLayers } from '@/server/service-layers.server'
import { seedOrganization } from './seed-organization'

const image = (
  name: string,
  state: typeof linkImageObject.$inferInsert.state,
  createdAt: number,
  staged = true,
) => ({
  key: `previews/${name}.png`,
  stagingKey: staged ? `pending/${name}.png` : null,
  organizationId: 'sweep-organization',
  state,
  createdAt,
})

it('revokes the images of a deleted organization so they stop being served', async () => {
  const db = createDb(env.DB)
  const owner = {
    id: 'image-owner',
    name: 'Owner',
    email: 'image-owner@example.com',
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await db.insert(user).values(owner)
  const org = await seedOrganization(db, owner)
  await db.insert(linkImageObject).values([
    { ...image('kept', 'active', Date.now(), false), organizationId: 'another-organization' },
    { ...image('removed', 'active', Date.now(), false), organizationId: org },
  ])
  const removed = await Effect.runPromise(
    Effect.flatMap(OrganizationRepository, (repo) => repo.remove(org, owner.id)).pipe(
      Effect.provide(serviceLayers(env)),
    ),
  )
  expect(removed).toBe(true)
  expect(
    (await db.select().from(linkImageObject))
      .map(({ key, state }) => ({ key, state }))
      .sort((a, b) => a.key.localeCompare(b.key)),
  ).toEqual([
    { key: 'previews/kept.png', state: 'active' },
    { key: 'previews/removed.png', state: 'revoked' },
  ])
})
