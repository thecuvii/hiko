import { Card } from '@/components/ui/card'
import { analytics } from './analytics'
import { analyticsPeriods } from './analytics-periods'
import type { AnalyticsSelection } from './analytics.schema'
import { AnalyticsClickCount } from '@/modules/analytics/blocks/analytics-click-count'
import { AnalyticsGeographyHeader } from '@/modules/analytics/blocks/analytics-geography-header'
import { AnalyticsSpanBadge } from '@/modules/analytics/blocks/analytics-span-badge'
import { AnalyticsGeographyPlaces } from './analytics-geography-places'

// Where clicks came from, as a card of the page: the same parts as Home's Where widget, with the period's
// clicks and the period on the title line. The page chooses the period, so it only reads here.
export function AnalyticsGeography({ selection }: { selection: AnalyticsSelection }) {
  const summary = analytics.useSummary(selection)
  const { countries: clicks } = analytics.useClickCountries(selection)
  const { heading, span } = analyticsPeriods[selection.range]
  return (
    <Card render={<section aria-label="Where" aria-busy={summary.isPending || undefined} />}>
      <AnalyticsGeographyHeader>
        {summary.data?.available && <AnalyticsClickCount clicks={summary.data.current.visits} />}
        <AnalyticsSpanBadge>{heading}</AnalyticsSpanBadge>
      </AnalyticsGeographyHeader>
      <AnalyticsGeographyPlaces summary={summary} clicks={clicks} span={span} />
    </Card>
  )
}
