import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from './link.repository.server'

// Earlier addresses that still redirect to the link, newest first.
export const listLinkAliases = (id: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:read')
    return { items: yield* (yield* LinkRepository).aliases(actor.organizationId, id) }
  })
