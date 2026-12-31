import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { linkMetadataQueryOptions } from './link-metadata.query'
import { publicMetadataUrl } from './public-metadata-url'
import { linkMetadataUnavailableReason } from './link-metadata-unavailable-reason'

// Destination metadata is requested only through `fetch`; opening or typing never contacts the destination.
// A pasted destination can be fetched right away by passing it, before it renders as the destination.
// `pasted` fetches the current destination on its own, for one pasted elsewhere before this opened.
export function useLinkMetadata(destination: string, pasted = false) {
  const organizationId = useOrganizationId()
  const client = useQueryClient()
  const target = destination.trim()
  const options = linkMetadataQueryOptions(organizationId, target)
  // Never refetched on its own; scraping counts against a shared limit.
  const canFetch = Boolean(publicMetadataUrl(target))
  const query = useQuery({ ...options, enabled: pasted && canFetch, staleTime: Infinity })
  return {
    data: query.isError ? undefined : query.data,
    error: query.error,
    isFetching: query.isFetching,
    canFetch,
    unavailableReason: linkMetadataUnavailableReason(target),
    fetch: (next = target) => {
      if (publicMetadataUrl(next.trim()))
        void client
          .fetchQuery(linkMetadataQueryOptions(organizationId, next.trim()))
          // The query keeps the error for whoever shows it.
          .catch(() => undefined)
    },
  }
}
