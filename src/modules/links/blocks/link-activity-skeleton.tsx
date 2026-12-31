import * as stylex from '@stylexjs/stylex'
import { Skeleton } from '@/components/ui/skeleton'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { AnalyticsGeographySkeleton } from '@/modules/analytics/blocks/analytics-geography-skeleton'
import { AnalyticsReportSections } from '@/modules/analytics/blocks/analytics-report-sections'
import { AnalyticsStatGrid } from '@/modules/analytics/blocks/analytics-stat-grid'
import { AnalyticsStatSkeleton } from '@/modules/analytics/blocks/analytics-stat-skeleton'
import { AnalyticsTrendSkeleton } from '@/modules/analytics/blocks/analytics-trend-skeleton'
import { AnalyticsChangesCard } from '@/modules/analytics/blocks/analytics-changes-card'
import { AnalyticsTrendChanges } from '@/modules/analytics/blocks/analytics-trend-changes'
import { space } from '@/styles/tokens.stylex'

// A link's activity while its first numbers load, in the place and size of each part: three headline stats,
// clicks over time beside its changes, then the breakdown's tabs over its first view.
export function LinkActivitySkeleton() {
  return (
    <AnalyticsReportSections>
      <VisuallyHidden role="status">Loading activity</VisuallyHidden>
      <AnalyticsStatGrid aria-hidden="true">
        {[0, 1, 2].map((stat) => (
          <AnalyticsStatSkeleton key={stat} />
        ))}
      </AnalyticsStatGrid>
      <AnalyticsTrendChanges>
        <AnalyticsTrendSkeleton />
        <AnalyticsChangesCard loading />
      </AnalyticsTrendChanges>
      <div aria-hidden="true" {...stylex.props(styles.breakdown)}>
        <Skeleton shape="block" width={240} height={32} />
        <AnalyticsGeographySkeleton />
      </div>
    </AnalyticsReportSections>
  )
}

const styles = stylex.create({
  breakdown: { display: 'flex', flexDirection: 'column', gap: space.md },
})
