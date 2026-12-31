import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from '@/modules/links/link.repository.server'
import type { LinkFilter } from '@/modules/links/link.schema'
import { toLinkRowData } from './to-link-row-data'

// One page of the links matching a filter, in the transfer shape.
export const exportLinks = (filter: LinkFilter, cursor?: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:read')
    const result = yield* (yield* LinkRepository).exportPage(actor.organizationId, filter, cursor)
    return {
      links: result.items.map(toLinkRowData),
      nextCursor: result.nextCursor,
    }
  })
