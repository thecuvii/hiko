import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from './link.repository.server'

export const getLink = (id: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:read')
    const record = yield* (yield* LinkRepository).get(actor.organizationId, id)
    if (!record) return yield* fail('NOT_FOUND', 'Link not found.', 404)
    return record
  })
