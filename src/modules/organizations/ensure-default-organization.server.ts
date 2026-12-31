import { and, eq } from 'drizzle-orm'
import { isAPIError } from 'better-auth/api'
import { Effect, Result } from 'effect'
import { attempt } from '@/server/attempt'
import type { Database } from '@/server/db.server'
import { fail } from '@/server/fail'
import { personNameFromEmail } from '@/modules/auth/person-name-from-email'
import { defaultOrganizationSlug } from './default-organization-slug'
import { initializeDefaultOrganization } from './initialize-default-organization.server'
import { member, organization } from './organization.table'

type OrganizationApi = {
  createOrganization: (input: {
    body: { userId: string; name: string; slug: string; keepCurrentActiveOrganization: boolean }
  }) => Promise<{ id: string } | null>
  addMember: (input: { body: { userId: string; organizationId: string; role: 'owner' } }) => Promise<unknown>
}

const unique = (columns: string) =>
  new RegExp(
    `^(?:D1_ERROR: )?UNIQUE constraint failed: ${columns}(?:: SQLITE_CONSTRAINT(?:_UNIQUE| \\(extended: SQLITE_CONSTRAINT_UNIQUE\\))?)?$`,
  )
const memberTaken = unique('member\\.organization_id, member\\.user_id')
const organizationTaken = unique('organization\\.(?:slug|default_for_user_id)')

function isDuplicate(cause: unknown, stage: 'create' | 'member') {
  for (let depth = 0; depth < 8 && cause instanceof Error; depth++) {
    if (isAPIError(cause)) {
      const code = cause.body?.code
      if (
        code === 'USER_IS_ALREADY_A_MEMBER_OF_THIS_ORGANIZATION' ||
        (stage === 'create' && code === 'ORGANIZATION_ALREADY_EXISTS')
      )
        return true
    }
    const message = cause.message.trim()
    if (memberTaken.test(message) || (stage === 'create' && organizationTaken.test(message))) return true
    cause = cause.cause
  }
  return false
}

// Auth owns creation and membership writes. The unique user binding makes retries converge,
// including recovery when D1 persisted the organization before Better Auth could add its owner.
export const ensureDefaultOrganization = (
  db: Database,
  api: OrganizationApi,
  person: { id: string; name: string; email: string },
) =>
  Effect.gen(function* () {
    const read = () =>
      attempt(() =>
        db
          .select({ id: organization.id, name: organization.name, role: member.role })
          .from(organization)
          .leftJoin(member, and(eq(member.organizationId, organization.id), eq(member.userId, person.id)))
          .where(eq(organization.defaultForUserId, person.id))
          .get(),
      )
    type Row = NonNullable<Effect.Success<ReturnType<typeof read>>>
    // A write that lost a race still succeeds once the persisted row it was meant to produce is visible.
    const settle = <A>(
      write: () => Promise<A>,
      stage: 'create' | 'member',
      message: string,
      done: (row: Row) => boolean,
    ) =>
      Effect.gen(function* () {
        const written = yield* Effect.result(attempt(write, message))
        // Persistence does not make audit, provider or other failures successful.
        if (Result.isFailure(written) && !isDuplicate(written.failure, stage))
          return yield* Effect.fail(written.failure)
        const row = yield* read()
        if (row && done(row)) return row
        if (Result.isFailure(written)) return yield* Effect.fail(written.failure)
        return yield* fail('DEFAULT_ORGANIZATION_UNAVAILABLE', message, 503)
      })
    let current =
      (yield* read()) ??
      (yield* settle(
        () =>
          api.createOrganization({
            body: {
              userId: person.id,
              name: `${person.name.trim() || personNameFromEmail(person.email)}’s workspace`,
              slug: defaultOrganizationSlug(person.id),
              keepCurrentActiveOrganization: true,
            },
          }),
        'create',
        'Could not create your default organization.',
        () => true,
      ))
    if (current.role === null) {
      const organizationId = current.id
      current = yield* settle(
        () => api.addMember({ body: { userId: person.id, organizationId, role: 'owner' } }),
        'member',
        'Could not initialize your default organization.',
        (row) => row.role === 'owner',
      )
    }
    if (current.role !== 'owner')
      return yield* fail('DEFAULT_ORGANIZATION_UNAVAILABLE', 'Your default organization is unavailable.', 503)
    yield* initializeDefaultOrganization(db, current, person)
    return current.id
  })
