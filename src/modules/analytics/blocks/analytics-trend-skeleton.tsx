import { TimeSeriesSkeleton } from '@/components/charts/time-series-skeleton'
import { Card } from '@/components/ui/card'
import { useTimeZone } from '@/components/ui/use-time-zone'
import { AnalyticsTrendHeader } from './analytics-trend-header'

// The trend shares its actual static heading, controls and complete plot and axis footprint.
export function AnalyticsTrendSkeleton() {
  return (
    <Card aria-busy="true">
      <AnalyticsTrendHeader description={`Times in ${useTimeZone()}`} disabled pending />
      <TimeSeriesSkeleton />
    </Card>
  )
}
