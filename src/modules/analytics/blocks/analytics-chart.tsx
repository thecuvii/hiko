import type { TimeSeriesMarker, TimeSeriesRange } from '@/components/charts/time-series'
import { TimeSeries } from '@/components/charts/time-series'
import type { AnalyticsBucket } from '@/modules/analytics/analytics.schema'
import { bucketLabel } from '@/modules/analytics/bucket-label'

// Clicks per bucket, with visitors in the readout and optional change markers and range selection.
export function AnalyticsChart({
  series,
  previousSeries,
  previousLabel,
  bucket,
  markers,
  selection,
  onSelectionChange,
  view,
  lettered,
}: {
  series: Array<{ bucket: string; visits: number; visitors: number }>
  previousSeries?: readonly number[] | null
  previousLabel?: string
  bucket: AnalyticsBucket
  markers?: readonly TimeSeriesMarker[]
  selection?: TimeSeriesRange | null
  onSelectionChange?: (range: TimeSeriesRange | null) => void
  view?: 'chart' | 'table'
  // Letters the changes for a ChangeList beside the chart; without it, the readout names them.
  lettered?: boolean
}) {
  return (
    <TimeSeries
      label={`Clicks per ${bucket}`}
      unit="clicks"
      secondaryUnit="visitors"
      comparison={previousSeries && previousLabel ? { label: previousLabel, values: previousSeries } : null}
      points={series.map((row) => ({
        key: row.bucket,
        label: bucketLabel(row.bucket, bucket, 'long'),
        shortLabel: bucketLabel(row.bucket, bucket, 'short'),
        value: row.visits,
        secondary: row.visitors,
      }))}
      markers={markers}
      selection={selection}
      onSelectionChange={onSelectionChange}
      view={view}
      lettered={lettered}
    />
  )
}
