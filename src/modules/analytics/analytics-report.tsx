import { useState } from 'react'
import type { TimeSeriesRange } from '@/components/charts/time-series'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { errorMessage } from '@/components/ui/error-message'
import { analytics } from './analytics'
import { analyticsDimensions } from './analytics-dimensions'
import type { AnalyticsSelection } from './analytics.schema'
import { AnalyticsBreakdowns } from './analytics-breakdowns'
import { AnalyticsStats } from './analytics-stats'
import { AnalyticsTrend } from './analytics-trend'
import { AnalyticsCompare } from './analytics-compare'
import { AnalyticsFlow } from './analytics-flow'
import { AnalyticsGeography } from './analytics-geography'
import { AnalyticsUnavailable } from './analytics-unavailable'
import { AnalyticsUtm } from './analytics-utm'
import { AnalyticsTimeWhere } from '@/modules/analytics/blocks/analytics-time-where'
import { bucketLabel } from './bucket-label'
import { bucketSpan } from './bucket-span'
import { useViewerTimeZone } from './use-viewer-time-zone'
import { AnalyticsReportSections } from '@/modules/analytics/blocks/analytics-report-sections'
import { AnalyticsReportStatus } from '@/modules/analytics/blocks/analytics-report-status'

const breakdownDimensions = analyticsDimensions.filter((dimension) => !dimension.startsWith('utm'))

// Waits for the summary, then lets each part read what it shows; stale numbers dim while a new filter loads.
// Selecting a stretch of the chart opens the comparison that explains it.
export function AnalyticsReport({
  selection,
  onChange,
}: {
  selection: AnalyticsSelection
  onChange: (selection: AnalyticsSelection) => void
}) {
  const { data, isPending, isUpdating, error } = analytics.useSummary(selection)
  // A selected stretch belongs to the report it was drawn on; another filter starts without one.
  const [brush, setBrush] = useState<{ key: string; range: TimeSeriesRange } | null>(null)
  const timeZone = useViewerTimeZone()
  const key = JSON.stringify({ selection, timeZone })
  const range = brush?.key === key ? brush.range : null
  const span = selectedSpan(data, range, timeZone)
  return (
    <AnalyticsReportSections aria-busy={isPending || isUpdating}>
      <AnalyticsStats selection={selection} />
      <AnalyticsReportStatus error={error} retained={Boolean(data?.available)} />
      {error && !data?.available ? (
        <Alert>
          <AlertDescription>{errorMessage(error)}</AlertDescription>
        </Alert>
      ) : !isPending && !data?.available ? (
        <AnalyticsUnavailable />
      ) : data?.available ? (
        <>
          <AnalyticsUtm selection={selection} onChange={onChange} />
          {!selection.linkId && <AnalyticsFlow selection={selection} />}
          <AnalyticsTimeWhere>
            <AnalyticsTrend
              selection={selection}
              onChange={onChange}
              range={range}
              onRangeChange={(next) => setBrush(next && { key, range: next })}
            />
            <AnalyticsGeography selection={selection} />
          </AnalyticsTimeWhere>
          <AnalyticsCompare
            selection={selection}
            span={span?.instants ?? null}
            label={span?.label ?? null}
            onChange={onChange}
            onClear={() => setBrush(null)}
          />
          <AnalyticsBreakdowns selection={selection} dimensions={breakdownDimensions} onChange={onChange} />
        </>
      ) : null}
    </AnalyticsReportSections>
  )
}

// Only indexes present in the current series can identify a selected time window.
function selectedSpan(
  data: ReturnType<typeof analytics.useSummary>['data'],
  range: TimeSeriesRange | null,
  timeZone: string,
) {
  if (!data || !range) return null
  const first = data.series[range.start]
  const last = data.series[range.end]
  if (!first || !last) return null
  return {
    instants: bucketSpan(first.bucket, last.bucket, data.bucket, timeZone),
    label:
      first === last
        ? bucketLabel(first.bucket, data.bucket, 'long')
        : `${bucketLabel(first.bucket, data.bucket, 'long')} to ${bucketLabel(last.bucket, data.bucket, 'long')}`,
  }
}
