import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { OrganizationRepository } from './organization.repository.server'

// Clears the example domain and its links in one step.
export const removeExamples = Effect.gen(function* () {
  const actor = yield* authorize('domains:write')
  yield* authorize('links:write')
  return yield* (yield* OrganizationRepository).removeExamples(actor.organizationId, actor)
})
