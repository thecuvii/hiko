import { env } from 'cloudflare:workers'
import { expect, it } from 'vitest'
import { Effect } from 'effect'
import { createDb } from '@/server/db.server'
import { domain } from '@/modules/domains/domain.table'
import { link } from '@/modules/links/link.table'
import { addExamples } from '@/modules/organizations/add-examples.server'
import { organizationRepositoryD1 } from '@/modules/organizations/organization.repository.server'

const db = () => createDb(env.DB)

it('never fails when the examples cannot be written', async () => {
  // No such organization, so the write is rejected; the failure is logged, not raised.
  await expect(
    Effect.runPromise(addExamples('missing').pipe(Effect.provide(organizationRepositoryD1(db())))),
  ).resolves.toBeUndefined()
  expect(await db().select().from(domain)).toHaveLength(0)
  expect(await db().select().from(link)).toHaveLength(0)
})
