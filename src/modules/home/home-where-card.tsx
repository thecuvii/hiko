import type { ComponentProps } from 'react'
import { DashboardCard } from '@/components/layout/dashboard-card'
import { AnalyticsGeographyPlaces } from '@/modules/analytics/analytics-geography-places'
import { analyticsPeriods } from '@/modules/analytics/analytics-periods'
import { AnalyticsClickCount } from '@/modules/analytics/blocks/analytics-click-count'
import { AnalyticsSpanSelect } from '@/modules/analytics/blocks/analytics-span-select'
import { trafficRanges } from './traffic-ranges'

type Range = (typeof trafficRanges)[number]['value']

const spans = trafficRanges.map((option) => ({ value: option.value, label: option.heading }))

// The Where widget's card, drawn from what its data hooks return so its workbench can draw it from fixtures:
// the map beside the top countries, with the span's clicks and the span, its own setting, on the title line.
export function HomeWhereCard({
  range,
  onRangeChange,
  summary,
  clicks,
}: {
  range: Range
  onRangeChange: (range: Range) => void
  summary: ComponentProps<typeof AnalyticsGeographyPlaces>['summary']
  clicks: ComponentProps<typeof AnalyticsGeographyPlaces>['clicks']
}) {
  const { span } = analyticsPeriods[range]
  return (
    <DashboardCard
      actions={
        <>
          {summary.data?.available && <AnalyticsClickCount clicks={summary.data.current.visits} />}
          <AnalyticsSpanSelect value={range} options={spans} onValueChange={onRangeChange} />
        </>
      }
      busy={summary.isPending}
      scrolls={false}
    >
      <AnalyticsGeographyPlaces summary={summary} clicks={clicks} span={span} />
    </DashboardCard>
  )
}
