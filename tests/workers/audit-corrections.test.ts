import { env } from 'cloudflare:workers'
import { Effect } from 'effect'
import { expect, it } from 'vitest'
import { createDb } from '@/server/db.server'
import { user } from '@/modules/auth/auth.table'
import { audit } from '@/modules/audit/audit.table'
import { AuditRepository, auditRepositoryD1 } from '@/modules/audit/audit.repository.server'
import { auditValues } from '@/modules/audit/audit-values'
import { systemActor } from '@/modules/audit/system-actor'
import { seedOrganization } from './seed-organization'

it('paginates tied audit timestamps without duplicates and scopes system activity to one organization', async () => {
  const db = createDb(env.DB)
  const person = {
    id: 'audit-owner',
    name: 'Owner',
    email: 'audit@example.com',
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await db.insert(user).values(person)
  const org = await seedOrganization(db, person)
  const outsider = { ...person, id: 'foreign-audit', email: 'foreign-audit@example.com' }
  await db.insert(user).values(outsider)
  const foreign = await seedOrganization(db, outsider)
  const entries = Array.from({ length: 55 }, (_, index) => ({
    ...auditValues(org, systemActor, 'domain.checked', { id: 'domain', label: 'test.example.com' }),
    id: `event-${String(index).padStart(3, '0')}`,
    createdAt: 1000,
  }))
  // Keep each statement below D1's parameter limit.
  for (const entry of entries) await db.insert(audit).values(entry)
  await db
    .insert(audit)
    .values(auditValues(foreign, systemActor, 'domain.checked', { id: 'foreign', label: '' }))
  const read = (cursor?: string) =>
    Effect.runPromise(
      Effect.flatMap(AuditRepository, (repo) =>
        repo.list(org, { actor: 'system', category: 'domain' }, cursor),
      ).pipe(Effect.provide(auditRepositoryD1(db))),
    )
  const first = await read()
  expect(first.items).toHaveLength(50)
  expect(first.nextCursor).not.toBeNull()
  const second = await read(first.nextCursor!)
  expect(second.items).toHaveLength(5)
  expect(second.nextCursor).toBeNull()
  const ids = [...first.items, ...second.items].map((entry) => entry.id)
  expect(new Set(ids).size).toBe(55)
  expect(ids).toEqual(entries.map((entry) => entry.id).reverse())
})

it('lists renamed actors once with their latest display name', async () => {
  const db = createDb(env.DB)
  const person = {
    id: 'rename',
    name: 'Owner',
    email: 'rename@example.com',
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await db.insert(user).values(person)
  const org = await seedOrganization(db, person)
  for (const [name, createdAt] of [
    ['Before', 1000],
    ['After', 2000],
  ] as const)
    await db.insert(audit).values({
      ...auditValues(org, { type: 'user', id: person.id, name }, 'link.created', { id: 'link', label: '' }),
      createdAt,
    })
  const actors = await Effect.runPromise(
    Effect.flatMap(AuditRepository, (repo) => repo.actors(org)).pipe(Effect.provide(auditRepositoryD1(db))),
  )
  expect(actors).toEqual([{ type: 'user', id: person.id, name: 'After' }])
})
