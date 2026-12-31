import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from './link.repository.server'

export const removeLinkAlias = (id: string, address: { domainId: string; slug: string }) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:write')
    if (!(yield* (yield* LinkRepository).removeAlias(actor.organizationId, id, address, actor)))
      return yield* fail('NOT_FOUND', 'This address no longer redirects to the link.', 404)
  })
