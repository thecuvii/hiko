import { Skeleton } from '@/components/ui/skeleton'
import { AnalyticsBreakdownList } from './analytics-breakdown-list'
import { AnalyticsBreakdownItem } from './analytics-breakdown-item'
import { AnalyticsBreakdownLabel } from './analytics-breakdown-label'
import { AnalyticsBreakdownValue } from './analytics-breakdown-value'
import { analyticsListLayout } from './analytics-list-layout'

export function AnalyticsBreakdownSkeleton({ rows = analyticsListLayout.visibleRows }: { rows?: number }) {
  return (
    <AnalyticsBreakdownList aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => (
        <AnalyticsBreakdownItem key={index} share={0}>
          <AnalyticsBreakdownLabel>
            <Skeleton width={120 - (index % 5) * 12} />
          </AnalyticsBreakdownLabel>
          <AnalyticsBreakdownValue>
            <Skeleton width={32} />
          </AnalyticsBreakdownValue>
        </AnalyticsBreakdownItem>
      ))}
    </AnalyticsBreakdownList>
  )
}
