import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { OrganizationRepository } from './organization.repository.server'

// Connected domains hold provider resources, so they are removed on their own first.
export const deleteOrganization = Effect.gen(function* () {
  const actor = yield* authorize('organization:delete')
  if (!(yield* (yield* OrganizationRepository).remove(actor.organizationId, actor.id)))
    return yield* fail('ORGANIZATION_IN_USE', 'Delete this organization’s domains first.', 409)
})
