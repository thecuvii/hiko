import { ChangeList } from '@/components/charts/change-list'
import { AnalyticsChangesCard } from '@/modules/analytics/blocks/analytics-changes-card'
import { bucketLabel } from '@/modules/analytics/bucket-label'
import { analytics } from './analytics'
import type { AnalyticsSelection } from './analytics.schema'

// The selection's link changes, lettered as on an AnalyticsTrend with lettered set.
export function AnalyticsChanges({ selection }: { selection: AnalyticsSelection }) {
  const { data, isPending } = analytics.useSummary(selection)
  const markers = analytics.useChangeMarkers(selection, data?.bucket, selection.linkId)
  return (
    <AnalyticsChangesCard loading={isPending}>
      {data?.available && (
        <ChangeList markers={markers} periodLabel={(key) => bucketLabel(key, data.bucket, 'short')} />
      )}
    </AnalyticsChangesCard>
  )
}
