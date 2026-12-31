import { Effect } from 'effect'
import { LinkRepository } from './link.repository.server'
import { normalizeSlug } from './normalize-slug'

// Archived and expired links resolve too, so callers can count visits to the gone page. An empty slug looks up
// only the domain, for visits to its root.
export const resolveLink = (hostname: string, slug: string, basePath = '') =>
  Effect.flatMap(LinkRepository, (repo) => repo.resolve(hostname, normalizeSlug(slug), basePath))
