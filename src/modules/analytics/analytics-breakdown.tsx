import { CardTitle } from '@/components/ui/card-title'
import { Text } from '@/components/ui/text'
import { formatNumber } from '@/components/ui/format-number'
import { analytics } from './analytics'
import { analyticsDimensionTitles } from './analytics-dimension-titles'
import { AnalyticsDimensionIcon } from '@/modules/analytics/blocks/analytics-dimension-icon'
import type { AnalyticsDimension } from './analytics-dimensions'
import type { AnalyticsSelection } from './analytics.schema'
import { AnalyticsBreakdownCard } from '@/modules/analytics/blocks/analytics-breakdown-card'
import { AnalyticsBreakdownItem } from '@/modules/analytics/blocks/analytics-breakdown-item'
import { AnalyticsBreakdownLabel } from '@/modules/analytics/blocks/analytics-breakdown-label'
import { AnalyticsBreakdownList } from '@/modules/analytics/blocks/analytics-breakdown-list'
import { AnalyticsBreakdownValue } from '@/modules/analytics/blocks/analytics-breakdown-value'
import { AnalyticsBreakdownBody } from '@/modules/analytics/blocks/analytics-breakdown-body'
import { AnalyticsBreakdownSkeleton } from '@/modules/analytics/blocks/analytics-breakdown-skeleton'
import { errorMessage } from '@/components/ui/error-message'

// Top values for one dimension. With onChange, choosing a row narrows the whole view to it and choosing it
// again clears it; without, the rows only read.
export function AnalyticsBreakdown({
  selection,
  dimension,
  onChange,
}: {
  selection: AnalyticsSelection
  dimension: AnalyticsDimension
  onChange?: (selection: AnalyticsSelection) => void
}) {
  const { data, isPending, error } = analytics.useSummary(selection)
  const items = data?.breakdowns[dimension] ?? []
  const title = analyticsDimensionTitles[dimension].breakdown
  const active = selection[dimension]
  const max = Math.max(1, ...items.map((item) => item.visits))
  return (
    <AnalyticsBreakdownCard render={<section aria-label={title} />}>
      <CardTitle icon={<AnalyticsDimensionIcon dimension={dimension} />}>{title}</CardTitle>
      <AnalyticsBreakdownBody role="region" aria-label={`${title} values`} tabIndex={0}>
        {isPending ? (
          <AnalyticsBreakdownSkeleton />
        ) : error ? (
          <Text size="sm">{errorMessage(error)}</Text>
        ) : data?.available === false ? (
          <Text size="sm">Analytics is not set up</Text>
        ) : items.length ? (
          <AnalyticsBreakdownList>
            {items.map((item) => (
              <AnalyticsBreakdownItem
                key={item.value}
                active={item.value === active}
                share={item.visits / max}
                onClick={
                  onChange &&
                  (() =>
                    onChange({ ...selection, [dimension]: item.value === active ? undefined : item.value }))
                }
              >
                <AnalyticsBreakdownLabel
                  icon={<AnalyticsDimensionIcon dimension={dimension} value={item.value} />}
                >
                  {item.label}
                </AnalyticsBreakdownLabel>
                <AnalyticsBreakdownValue>{formatNumber(item.visits)}</AnalyticsBreakdownValue>
              </AnalyticsBreakdownItem>
            ))}
          </AnalyticsBreakdownList>
        ) : (
          <Text size="sm">No clicks in this period</Text>
        )}
      </AnalyticsBreakdownBody>
    </AnalyticsBreakdownCard>
  )
}
