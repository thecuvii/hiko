import type { AnalyticsFilter } from './analytics.schema'
import { analyticsDimensions } from './analytics-dimensions'
import type { AnalyticsResult, Analytics } from './analytics.service.server'
import { bucketKey } from './bucket-key'
import { fillSeries } from './fill-series'
import type { SyntheticClick } from './synthetic-click'
import { syntheticCounts } from './synthetic-counts'
import { syntheticSelect } from './synthetic-select'

const totals = (events: SyntheticClick[]) => ({
  visits: events.length,
  visitors: new Set(events.map((event) => event.visitor)).size,
})

export function syntheticSummary(
  clicks: readonly SyntheticClick[],
  filter: AnalyticsFilter,
  window: Parameters<typeof Analytics.Service.summary>[2],
  now: number,
): AnalyticsResult {
  const current = syntheticSelect(clicks, filter, window, now)
  const buckets = new Map<string, SyntheticClick[]>()
  for (const event of current) {
    const key = bucketKey(event.at, window.bucket, filter.tz)
    const events = buckets.get(key) ?? []
    events.push(event)
    buckets.set(key, events)
  }
  const series = fillSeries(
    [...buckets].map(([bucket, events]) => ({ bucket, ...totals(events) })),
    window,
    filter.tz,
  )
  const previous =
    window.previous === null
      ? null
      : syntheticSelect(clicks, filter, { start: window.previous, end: window.start }, now)
  // The period before is bucketed a span later, so its buckets line up with the current ones.
  const shift = window.start - (window.previous ?? window.start)
  const previousCounts = new Map<string, number>()
  for (const event of previous ?? []) {
    const key = bucketKey(event.at + shift, window.bucket, filter.tz)
    previousCounts.set(key, (previousCounts.get(key) ?? 0) + 1)
  }
  const allTraffic = syntheticSelect(clicks, filter, window, now, 'all')
  return {
    available: true,
    sampled: false,
    bucket: window.bucket,
    current: totals(current),
    previous: previous && totals(previous),
    excluded: allTraffic.filter((event) => event.traffic === 'bot' || event.traffic === 'preview').length,
    series,
    previousSeries:
      previous && filter.previousSeries ? series.map((row) => previousCounts.get(row.bucket) ?? 0) : null,
    breakdowns: Object.fromEntries(
      analyticsDimensions.map((dimension) => [dimension, syntheticCounts(current, dimension, 10)]),
    ) as AnalyticsResult['breakdowns'],
  }
}
