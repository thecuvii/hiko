import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { AnalyticsStat } from './analytics-stat'
import { AnalyticsStatLabel } from './analytics-stat-label'
import { AnalyticsStatValue } from './analytics-stat-value'
import { AnalyticsStatComparison } from './analytics-stat-comparison'
import { AnalyticsStatLiveline } from './analytics-stat-liveline'

// A headline stat while it loads; each line takes the height of the text it stands in for.
export function AnalyticsStatSkeleton({ label = 'Clicks', icon }: { label?: string; icon?: ReactNode }) {
  return (
    <AnalyticsStat aria-hidden="true">
      <AnalyticsStatLabel icon={icon}>{label}</AnalyticsStatLabel>
      <AnalyticsStatValue>
        <Skeleton width={96} height={28} />
      </AnalyticsStatValue>
      <AnalyticsStatComparison>
        <Skeleton width="52%" height={12} />
      </AnalyticsStatComparison>
      <AnalyticsStatLiveline values={[]} />
    </AnalyticsStat>
  )
}
