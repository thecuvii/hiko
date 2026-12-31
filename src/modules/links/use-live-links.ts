import { useViewerTimeZone } from '@/modules/analytics/use-viewer-time-zone'
import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import type { LinkFilter } from './link.schema'
import { liveLinksQueryOptions } from './links.query'

// Refreshes the links on screen and their counts every minute while the page is visible, without moving
// them. Returns the latest daily clicks of every link the filter matches (null without analytics) and
// whether they were still being computed; undefined until known.
export function useLiveLinks(filter: LinkFilter, ids: readonly string[], enabled: boolean) {
  return useQuery({
    ...liveLinksQueryOptions(useOrganizationId(), filter, ids, useViewerTimeZone()),
    enabled,
  }).data
}
