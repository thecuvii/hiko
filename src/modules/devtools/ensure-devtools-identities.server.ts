import { Effect } from 'effect'
import type { createAuth } from '@/modules/auth/auth.server'
import { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import { devtoolsMetadata } from './devtools-metadata'
import type {
  DevtoolsIdentityPlan,
  DevtoolsInvitation,
  DevtoolsMembership,
  DevtoolsPerson,
} from './devtools-identity-plan.types'

// Preflight has already checked all known conflicts. Better Auth remains the identity writer.
export const ensureDevtoolsIdentities = (auth: ReturnType<typeof createAuth>, plan: DevtoolsIdentityPlan) =>
  Effect.gen(function* () {
    const context = yield* attempt(() => auth.$context)
    const adapter = context.adapter
    if (plan.organization.create) {
      const org = yield* attempt(() =>
        createMissing(
          () =>
            adapter.findOne<{ metadata: string | null }>({
              model: 'organization',
              where: [{ field: 'id', value: 'demo-northstar' }],
            }),
          () =>
            adapter.create<Record<string, unknown>, { metadata: string | null }>({
              model: 'organization',
              forceAllowId: true,
              data: {
                id: 'demo-northstar',
                name: 'Northstar Studio',
                slug: 'northstar-studio',
                metadata: JSON.stringify(plan.organization.metadata),
                createdAt: new Date(plan.now - 120 * 86_400_000),
              },
            }),
        ),
      )
      if (!devtoolsMetadata(org.metadata))
        return yield* Effect.fail(conflict('The demo organization id belongs to another workspace.'))
    }
    const uniqueUsers = [...new Map(plan.users.map((item) => [item.person.id, item])).values()]
    for (const { person, createdAt, create } of uniqueUsers) {
      if (!create) continue
      const user = yield* attempt(() =>
        createMissing(
          () =>
            adapter.findOne<DevtoolsPerson>({
              model: 'user',
              where: [{ field: 'email', value: person.email }],
            }),
          () =>
            context.internalAdapter.createUser(
              {
                ...person,
                emailVerified: true,
                createdAt,
                updatedAt: new Date(plan.now - 2 * 86_400_000),
              },
              { method: 'email-otp' },
            ),
        ),
      )
      if (user.id !== person.id)
        return yield* Effect.fail(conflict('A demo user changed during setup. Try again.'))
    }
    for (const { member, create } of plan.memberships) {
      if (!create) continue
      const current = yield* attempt(() =>
        createMissing(
          () =>
            adapter.findOne<DevtoolsMembership>({
              model: 'member',
              where: [{ field: 'id', value: member.id }],
            }),
          () =>
            adapter.create<Record<string, unknown>, DevtoolsMembership>({
              model: 'member',
              forceAllowId: true,
              data: member,
            }),
        ),
      )
      if (current.organizationId !== member.organizationId || current.userId !== member.userId)
        return yield* Effect.fail(conflict('A demo membership changed during setup. Try again.'))
    }
    for (const { invitation, create } of plan.invitations) {
      if (!create) continue
      const current = yield* attempt(() =>
        createMissing(
          () =>
            adapter.findOne<DevtoolsInvitation>({
              model: 'invitation',
              where: [{ field: 'id', value: invitation.id }],
            }),
          () =>
            adapter.create<Record<string, unknown>, DevtoolsInvitation>({
              model: 'invitation',
              forceAllowId: true,
              data: invitation,
            }),
        ),
      )
      if (
        current.organizationId !== invitation.organizationId ||
        current.email !== invitation.email ||
        current.inviterId !== invitation.inviterId ||
        current.createdAt.getTime() !== invitation.createdAt.getTime() ||
        current.role !== invitation.role
      )
        return yield* Effect.fail(conflict('A demo invitation changed during setup. Try again.'))
    }
  })

// A second local setup may win a unique constraint after preflight; only an actual persisted winner is reused.
async function createMissing<T>(read: () => Promise<T | null>, create: () => Promise<T>): Promise<T> {
  try {
    return await create()
  } catch (error) {
    const winner = await read()
    if (winner) return winner
    throw error
  }
}

function conflict(message: string) {
  return new AppError({ code: 'DEMO_CONFLICT', message, status: 409 })
}
