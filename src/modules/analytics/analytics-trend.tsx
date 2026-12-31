import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { errorMessage } from '@/components/ui/error-message'
import { TimeSeriesSkeleton } from '@/components/charts/time-series-skeleton'
import { AnalyticsTrendMessage } from '@/modules/analytics/blocks/analytics-trend-message'
import { pluralize } from '@/components/ui/pluralize'
import { analytics } from './analytics'
import type { AnalyticsSelection } from './analytics.schema'
import { AnalyticsChart } from '@/modules/analytics/blocks/analytics-chart'
import { AnalyticsTrendHeader } from '@/modules/analytics/blocks/analytics-trend-header'
import type { TimeSeriesRange } from '@/components/charts/time-series'
import { useViewerTimeZone } from './use-viewer-time-zone'
import { analyticsPeriods } from './analytics-periods'

// Clicks per bucket with link changes marked; with onRangeChange, dragging across the chart selects a stretch
// to explain. Bot and link-preview requests can be counted in once there are any. With lettered, the marks
// are lettered for an AnalyticsChanges beside the chart; without, each mark counts its changes.
export function AnalyticsTrend({
  selection,
  onChange,
  range = null,
  onRangeChange,
  lettered = false,
}: {
  selection: AnalyticsSelection
  onChange: (selection: AnalyticsSelection) => void
  range?: TimeSeriesRange | null
  onRangeChange?: (range: TimeSeriesRange | null) => void
  lettered?: boolean
}) {
  const { data, isPending, error } = analytics.useSummary(selection)
  const markers = analytics.useChangeMarkers(selection, data?.bucket, selection.linkId)
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const bots = selection.bots === true
  const timeZone = useViewerTimeZone()
  const description = describeTrend(data, bots, Boolean(onRangeChange), timeZone)
  return (
    <Card render={<section aria-label="Clicks over time" aria-busy={isPending || undefined} />}>
      <AnalyticsTrendHeader
        description={description}
        bots={bots}
        disabled={isPending || !data?.available || ((data?.excluded ?? 0) === 0 && !bots)}
        pending={isPending || !data?.available}
        onBotsChange={(checked) => onChange({ ...selection, bots: checked || undefined })}
        view={view}
        onViewChange={setView}
      />
      {isPending ? (
        <TimeSeriesSkeleton />
      ) : !data?.available ? (
        <AnalyticsTrendMessage>
          {error ? errorMessage(error) : 'Analytics is not set up'}
        </AnalyticsTrendMessage>
      ) : (
        <AnalyticsChart
          series={data.series}
          bucket={data.bucket}
          previousSeries={data.previousSeries}
          previousLabel={analyticsPeriods[selection.range].previous}
          markers={markers}
          view={view}
          selection={range}
          onSelectionChange={onRangeChange}
          lettered={lettered}
        />
      )}
    </Card>
  )
}

function describeTrend(
  data: ReturnType<typeof analytics.useSummary>['data'],
  bots: boolean,
  selectable: boolean,
  timeZone: string,
) {
  const descriptions = [`Times in ${timeZone}`]
  if (selectable && data && data.current.visits > 0)
    descriptions.push('Drag across the chart to explain a stretch')
  if (data && data.excluded > 0) {
    const requests = pluralize(data.excluded, 'bot and link-preview request')
    descriptions.push(bots ? `Includes ${requests}` : `${requests} not counted`)
  }
  return descriptions.join(' · ')
}
