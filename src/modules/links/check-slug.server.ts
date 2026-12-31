import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { DomainRepository } from '@/modules/domains/domain.repository.server'
import { LinkRepository } from './link.repository.server'
import { normalizeSlug } from './normalize-slug'
import { slugRule } from './slug-rule'
import { validSlug } from './valid-slug'

// Whether a short code can be used on a domain; a link keeps its own code.
export const checkSlug = (domainId: string, input: string, linkId?: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:write')
    // Slugs are only checked on this organization's own domains.
    if (!(yield* (yield* DomainRepository).get(actor.organizationId, domainId)))
      return yield* fail('NOT_FOUND', 'Domain not found.', 404)
    const slug = normalizeSlug(input)
    if (!validSlug(slug))
      return {
        slug,
        available: false,
        message: slugRule,
      }
    const [owner] = yield* (yield* LinkRepository).slugOwners(domainId, [slug])
    return owner && owner.id !== linkId
      ? { slug, available: false, message: 'Already used on this domain.' }
      : { slug, available: true, message: null }
  })
