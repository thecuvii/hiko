import { useDashboardSetting } from '@/components/layout/use-dashboard-setting'
import { analytics } from '@/modules/analytics/analytics'
import { HomeWhereCard } from './home-where-card'
import { trafficRanges } from './traffic-ranges'
import { trafficSelection } from './traffic-selection'

// The Where widget: its span is a setting saved with its place in the layout, and its card is drawn from the
// summary and the visits per country over that span.
export function HomeWhere() {
  const [range, setRange] = useDashboardSetting(
    'range',
    trafficRanges.map((option) => option.value),
    '7d',
  )
  const selection = trafficSelection(range)
  return (
    <HomeWhereCard
      range={range}
      onRangeChange={setRange}
      summary={analytics.useSummary(selection)}
      clicks={analytics.useClickCountries(selection).countries}
    />
  )
}
