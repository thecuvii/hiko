import { useViewerTimeZone } from '@/modules/analytics/use-viewer-time-zone'
import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { useSyncPending } from '@/modules/sync/use-sync-pending'
import { moversQueryOptions } from './movers.query'

const none: Array<{ id: string; clicks: number; previous: number; change: number }> = []
const noScale = { gain: 0, loss: 0 }

// Links with enough clicks in the last 7 complete days, ranked by their change against the 7 before: the top
// few with both periods' clicks, and how many qualify in all. The links themselves come from sync.
export function useMovers() {
  const query = useQuery(moversQueryOptions(useOrganizationId(), useViewerTimeZone()))
  const syncing = useSyncPending()
  return {
    items: query.data?.items ?? none,
    scale: query.data?.scale ?? noScale,
    total: query.data?.total ?? 0,
    available: query.data?.available ?? true,
    // The ranking can arrive before the organization's first sync supplies its links.
    isPending: query.isPending || syncing,
    // A failed refresh keeps the ranking already shown.
    error: query.isLoadingError ? query.error : null,
  }
}
