import { queryOptions } from '@tanstack/react-query'
import { abortableDelay } from '@/components/ui/abortable-delay'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import { linkKeys } from './links.query'

// Whether a short code is free on a domain, optionally after a pause so typing settles first.
export const slugCheckQueryOptions = (
  organizationId: string,
  domainId: string,
  slug: string,
  linkId?: string,
  delay = 0,
) =>
  queryOptions({
    queryKey: [...linkKeys.all(organizationId), 'slug', domainId, slug, linkId] as const,
    queryFn: async ({ signal }) => {
      if (delay) await abortableDelay(delay, signal)
      return unwrap(
        api
          .organizations({ organizationId })
          .links.slug.get({ query: { domainId, slug, linkId }, fetch: { signal } }),
      )
    },
    staleTime: 10_000,
  })
