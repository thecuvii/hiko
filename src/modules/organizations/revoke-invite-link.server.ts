import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { OrganizationRepository } from './organization.repository.server'

export const revokeInviteLink = (id: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('members:write')
    if (!(yield* (yield* OrganizationRepository).revoke(actor.organizationId, id, actor)))
      return yield* fail('NOT_FOUND', 'Invite link not found or already revoked.', 404)
  })
