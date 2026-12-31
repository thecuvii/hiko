import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from './link.repository.server'

// The links among these ids that still exist, in no particular order.
export const getLinks = (ids: readonly string[]) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:read')
    return yield* (yield* LinkRepository).getMany(actor.organizationId, ids)
  })
