import { Effect } from 'effect'
import type { createAuth } from '@/modules/auth/auth.server'
import { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import { devtoolsMetadata } from './devtools-metadata'
import { devtoolsSeedIdentities } from './devtools-seed-identities'
import type {
  DevtoolsIdentityPlan,
  DevtoolsInvitation,
  DevtoolsMembership,
  DevtoolsPerson,
} from './devtools-identity-plan.types'

const organizationId = 'demo-northstar'

// Resolve every auth ID and uniqueness boundary before setup is allowed to write anything.
export const prepareDevtoolsIdentities = (
  auth: ReturnType<typeof createAuth>,
  requestedOwner: DevtoolsPerson,
) =>
  Effect.gen(function* () {
    const context = yield* attempt(() => auth.$context)
    return yield* attempt(async (): Promise<DevtoolsIdentityPlan> => {
      const adapter = context.adapter
      const now = Date.now()
      const fixtures = devtoolsSeedIdentities()
      const org = await adapter.findOne<{ id: string; metadata: string | null }>({
        model: 'organization',
        where: [{ field: 'id', value: organizationId }],
      })
      const metadata = org
        ? devtoolsMetadata(org.metadata)
        : { localDemo: true as const, localDemoReady: false }
      if (!metadata) throw conflict('The demo organization id belongs to another workspace.')
      if (!org) {
        const slugOwner = await adapter.findOne<{ id: string }>({
          model: 'organization',
          where: [{ field: 'slug', value: 'northstar-studio' }],
        })
        if (slugOwner) throw conflict('The demo organization slug is already in use.')
      }

      const requestedPeople = [requestedOwner, ...fixtures.teammates]
      const users = await Promise.all(
        requestedPeople.map(async (person, index) => {
          const [byEmail, byId] = await Promise.all([
            adapter.findOne<DevtoolsPerson>({
              model: 'user',
              where: [{ field: 'email', value: person.email }],
            }),
            adapter.findOne<DevtoolsPerson>({ model: 'user', where: [{ field: 'id', value: person.id }] }),
          ])
          if (!byEmail && byId) throw conflict('A demo user id is already in use.')
          return {
            person: byEmail ?? { id: person.id, name: person.name, email: person.email },
            create: !byEmail,
            createdAt: new Date(now - (index === 0 ? 180 : 142 - index * 2) * 86_400_000),
          }
        }),
      )
      const owner = users[0].person
      const teammates = users.slice(1).map((planned) => planned.person)
      const requestedMemberships = [
        { person: owner, id: 'demo-member-owner', role: 'owner' },
        ...fixtures.teammates.map((fixture, index) => ({
          person: teammates[index],
          id: `demo-member-${fixture.key}`,
          role: fixture.role,
        })),
      ]
      const uniqueMemberships = [
        ...new Map(requestedMemberships.map((item) => [item.person.id, item])).values(),
      ]
      const membershipsRequest = Promise.all(
        uniqueMemberships.map(async ({ person, id, role }) => {
          const [current, byId] = await Promise.all([
            adapter.findOne<DevtoolsMembership>({
              model: 'member',
              where: [
                { field: 'organizationId', value: organizationId },
                { field: 'userId', value: person.id },
              ],
            }),
            adapter.findOne<DevtoolsMembership>({ model: 'member', where: [{ field: 'id', value: id }] }),
          ])
          if (!current && byId) throw conflict('A demo membership id is already in use.')
          if (person.id === owner.id && current && current.role !== 'owner')
            throw conflict('The demo workspace needs a current owner before setup can continue.')
          return {
            create: !current,
            member: current ?? {
              id,
              organizationId,
              userId: person.id,
              role: person.id === owner.id ? 'owner' : role,
              createdAt: new Date(now - 120 * 86_400_000),
            },
          }
        }),
      )
      const invitationsRequest = Promise.all(
        fixtures.invitations.map(async (fixture, index) => {
          const current = await adapter.findOne<DevtoolsInvitation>({
            model: 'invitation',
            where: [{ field: 'id', value: fixture.id }],
          })
          if (current && (current.organizationId !== organizationId || current.email !== fixture.email))
            throw conflict('A demo invitation id is already in use.')
          const invitation = current ?? {
            id: fixture.id,
            organizationId,
            email: fixture.email,
            role: fixture.role,
            status: 'pending',
            expiresAt: new Date(now + 86_400_000),
            createdAt: new Date(now - (index + 1) * 3_600_000),
            inviterId: owner.id,
          }
          const inviter =
            invitation.inviterId === owner.id
              ? owner
              : await adapter.findOne<DevtoolsPerson>({
                  model: 'user',
                  where: [{ field: 'id', value: invitation.inviterId }],
                })
          if (!inviter) throw conflict('A demo invitation has no valid inviter.')
          return { invitation, inviterName: inviter.name || inviter.email, create: !current }
        }),
      )
      const [memberships, invitations] = await Promise.all([membershipsRequest, invitationsRequest])
      return {
        now,
        owner,
        teammates,
        organization: { create: !org, metadata },
        users,
        memberships,
        invitations,
      }
    })
  })

function conflict(message: string) {
  return new AppError({ code: 'DEMO_CONFLICT', message, status: 409 })
}
