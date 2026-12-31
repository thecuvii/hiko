import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from './link.repository.server'

export const deleteLink = (id: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:write')
    if (!(yield* (yield* LinkRepository).removeMany(actor.organizationId, [id], actor)).length)
      return yield* fail('NOT_FOUND', 'Link not found.', 404)
  })
