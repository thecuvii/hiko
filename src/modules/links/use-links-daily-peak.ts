import { useMemo } from 'react'
import { useViewerTimeZone } from '@/modules/analytics/use-viewer-time-zone'
import { linkStatsKey } from '@/modules/sync/link-stats-key'
import { useCollectionItems } from '@/modules/sync/use-collection-items'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'

// The busiest day among these links over the last 30 days, so their trends can share one scale; undefined
// when analytics are unavailable.
export function useLinksDailyPeak(ids: readonly string[]) {
  const timeZone = useViewerTimeZone()
  const keys = useMemo(() => ids.map((id) => linkStatsKey(timeZone, id)), [ids, timeZone])
  const stats = useCollectionItems(useOrganizationStore().linkStats, keys)
  return stats.length === 0 ? undefined : Math.max(1, ...stats.flatMap((item) => item.daily))
}
