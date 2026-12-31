import type { AnalyticsDimension } from './analytics-dimensions'
import type { AnalyticsSelection } from './analytics.schema'
import { AnalyticsBreakdown } from './analytics-breakdown'
import { AnalyticsReportGrid } from './blocks/analytics-report-grid'

export function AnalyticsBreakdowns({
  selection,
  dimensions,
  onChange,
}: {
  selection: AnalyticsSelection
  dimensions: readonly AnalyticsDimension[]
  onChange: (selection: AnalyticsSelection) => void
}) {
  return (
    <AnalyticsReportGrid>
      {dimensions.map((dimension) => (
        <AnalyticsBreakdown key={dimension} selection={selection} dimension={dimension} onChange={onChange} />
      ))}
    </AnalyticsReportGrid>
  )
}
