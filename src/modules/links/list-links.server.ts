import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from './link.repository.server'
import type { LinkFilter } from './link.schema'

export const listLinks = (filter: LinkFilter) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:read')
    return yield* (yield* LinkRepository).list(actor.organizationId, filter)
  })
