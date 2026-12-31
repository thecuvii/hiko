import { useViewerTimeZone } from '@/modules/analytics/use-viewer-time-zone'
import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { useSyncPending } from '@/modules/sync/use-sync-pending'
import type { LinkFilter } from './link.schema'
import { linksQueryOptions } from './links.query'

const none: string[] = []

// A page of links: the query decides membership and order, sync supplies each link.
export function useLinks(filter: LinkFilter) {
  const query = useQuery(linksQueryOptions(useOrganizationId(), filter, useViewerTimeZone()))
  const syncing = useSyncPending()
  return {
    ids: query.data?.ids ?? none,
    total: query.data?.total ?? 0,
    page: query.data?.page ?? filter.page ?? 1,
    pageSize: query.data?.pageSize ?? filter.pageSize ?? 25,
    // Daily clicks of every matching link when the order was fetched; null without analytics.
    clicks: query.data?.clicks ?? null,
    // The counts were still being computed; they arrive shortly.
    counting: query.data?.counting ?? false,
    // A click-based order fell back to newest first.
    unranked: query.data?.unranked ?? false,
    // The ids can arrive before the organization's first sync supplies their links.
    isPending: query.isPending || syncing,
    // The previous filter's links stay on screen while the new ones load.
    isUpdating: query.isPlaceholderData,
    error: query.error,
    // Fetches the order again, such as after counts moved under a click-based sort.
    resort: () => void query.refetch(),
  }
}
