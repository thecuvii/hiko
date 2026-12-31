import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { OrganizationRepository } from './organization.repository.server'

export const getRoster = Effect.gen(function* () {
  const actor = yield* authorize('members:read')
  const manages = yield* Effect.isSuccess(authorize('members:write'))
  return yield* (yield* OrganizationRepository).roster(actor.organizationId, manages)
})
