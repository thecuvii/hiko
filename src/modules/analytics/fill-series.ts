import { eachDayOfInterval, eachHourOfInterval } from 'date-fns'
import { tz } from '@date-fns/tz'
import type { AnalyticsBucket } from './analytics.schema'
import { bucketKey } from './bucket-key'

type Point = { bucket: string; visits: number; visitors: number }

// Analytics Engine omits empty buckets; emit every hour or day of the window in the viewer's time zone.
export function fillSeries(
  rows: Point[],
  window: { start: number; end: number; bucket: AnalyticsBucket },
  timeZone: string,
) {
  const observed = new Map(rows.map((row) => [row.bucket, row]))
  const each = window.bucket === 'hour' ? eachHourOfInterval : eachDayOfInterval
  // Stepping in the zone itself covers half-hour offsets; a repeated hour when clocks go back collapses to one key.
  const steps = each({ start: window.start, end: window.end - 1 }, { in: tz(timeZone) })
  const keys = new Set(steps.map((step) => bucketKey(step, window.bucket, timeZone)))
  return [...keys].map((bucket) => observed.get(bucket) ?? { bucket, visits: 0, visitors: 0 })
}
