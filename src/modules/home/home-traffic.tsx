import { useDashboardSetting } from '@/components/layout/use-dashboard-setting'
import { analytics } from '@/modules/analytics/analytics'
import { HomeTrafficCard } from './home-traffic-card'
import { trafficRanges } from './traffic-ranges'
import { trafficSelection } from './traffic-selection'

// The Traffic widget: its span is a setting saved with its place in the layout, and its card is drawn from the
// summary over that span.
export function HomeTraffic() {
  const [range, setRange] = useDashboardSetting(
    'range',
    trafficRanges.map((option) => option.value),
    '7d',
  )
  const selection = trafficSelection(range)
  const summary = analytics.useSummary(selection)
  return <HomeTrafficCard range={range} onRangeChange={setRange} summary={summary} />
}
