import type { DBAdapter, DBAdapterInstance, Where } from 'better-auth'
import { APIError } from 'better-auth/api'
import { and, eq, exists, ne, notExists, or } from 'drizzle-orm'
import { alias } from 'drizzle-orm/sqlite-core'
import { attempt } from '@/server/attempt'
import type { Database } from '@/server/db.server'
import { runEffect } from '@/server/run-effect.server'
import { isRole } from './is-role'
import { member, organization } from './organization.table'

function memberId(where: Where[]) {
  const condition = where[0]
  if (
    where.length !== 1 ||
    condition.field !== 'id' ||
    (condition.operator && condition.operator !== 'eq') ||
    typeof condition.value !== 'string'
  )
    throw new APIError('BAD_REQUEST', { message: 'Choose one organization member.' })
  return condition.value
}

function mayRemoveOwner(db: Database) {
  const remaining = alias(member, 'remaining_owner')
  return and(
    notExists(
      db
        .select({ id: organization.id })
        .from(organization)
        .where(
          and(eq(organization.id, member.organizationId), eq(organization.defaultForUserId, member.userId)),
        ),
    ),
    or(
      ne(member.role, 'owner'),
      exists(
        db
          .select({ id: remaining.id })
          .from(remaining)
          .where(
            and(
              eq(remaining.organizationId, member.organizationId),
              eq(remaining.role, 'owner'),
              ne(remaining.id, member.id),
            ),
          ),
      ),
    ),
  )
}

function protectedOwner() {
  return new APIError('BAD_REQUEST', { message: 'The organization must retain its owner.' })
}

function unsupportedMemberMutation() {
  return new APIError('BAD_REQUEST', { message: 'Change organization members individually.' })
}

// Better Auth still owns membership operations. Its D1 writes include the owner
// predicate in the mutation itself, so racing requests cannot remove the last owner,
// and a default organization's owner can never leave, be removed or be demoted.
export function organizationMemberAdapter(db: Database, factory: DBAdapterInstance): DBAdapterInstance {
  return (options) => {
    const adapter = factory(options)
    const guarded: DBAdapter = {
      ...adapter,
      async update<T>(input: Parameters<DBAdapter['update']>[0]): Promise<T | null> {
        if (input.model !== 'member') return adapter.update<T>(input)
        const id = memberId(input.where)
        const role: unknown = input.update.role
        if (
          Object.keys(input.update).some((key) => key !== 'role') ||
          typeof role !== 'string' ||
          !isRole(role)
        )
          throw unsupportedMemberMutation()
        const [updated] = await runEffect(
          attempt(() =>
            db
              .update(member)
              .set({ role })
              .where(and(eq(member.id, id), role === 'owner' ? undefined : mayRemoveOwner(db)))
              .returning(),
          ),
        )
        if (!updated) throw protectedOwner()
        // This adapter's member model is exactly the module's Drizzle row shape.
        return updated as T
      },
      async delete(input) {
        if (input.model !== 'member') return adapter.delete(input)
        const id = memberId(input.where)
        const removed = await runEffect(
          attempt(() =>
            db
              .delete(member)
              .where(and(eq(member.id, id), mayRemoveOwner(db)))
              .returning({ id: member.id }),
          ),
        )
        if (!removed.length) throw protectedOwner()
      },
      async updateMany(input) {
        if (input.model === 'member') throw unsupportedMemberMutation()
        return adapter.updateMany(input)
      },
      async deleteMany(input) {
        if (input.model === 'member') throw unsupportedMemberMutation()
        return adapter.deleteMany(input)
      },
      async consumeOne<T>(input: Parameters<DBAdapter['consumeOne']>[0]): Promise<T | null> {
        if (input.model === 'member') throw unsupportedMemberMutation()
        return adapter.consumeOne<T>(input)
      },
      async incrementOne<T>(input: Parameters<DBAdapter['incrementOne']>[0]): Promise<T | null> {
        if (input.model === 'member') throw unsupportedMemberMutation()
        return adapter.incrementOne<T>(input)
      },
      // D1 has no interactive transactions. Keep Better Auth's transaction scope
      // on the guarded adapter instead of exposing the original adapter again.
      transaction: async (callback) => callback(guarded),
    }
    return guarded
  }
}
