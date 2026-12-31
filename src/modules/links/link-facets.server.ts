import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from './link.repository.server'

// Existing tags and creators, for filters and the tag picker.
export const linkFacets = Effect.gen(function* () {
  const actor = yield* authorize('links:read')
  return yield* (yield* LinkRepository).facets(actor.organizationId)
})
