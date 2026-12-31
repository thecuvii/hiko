import { useViewerTimeZone } from '@/modules/analytics/use-viewer-time-zone'
import { linkStatsKey } from '@/modules/sync/link-stats-key'
import { useCollectionItem } from '@/modules/sync/use-collection-item'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'

// Visits in the last 30 days and per day in the viewer's time zone; undefined when analytics are unavailable.
export function useLinkStats(id: string) {
  return useCollectionItem(useOrganizationStore().linkStats, linkStatsKey(useViewerTimeZone(), id))
}
