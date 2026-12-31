import { analyticsDimensions } from './analytics-dimensions'
import type { AnalyticsFilter } from './analytics.schema'
import { analyticsRetention } from './analytics-retention'
import type { SyntheticClick } from './synthetic-click'

// Provider callers supply exact bounds; the recent feed instead uses the retained human window.
export function syntheticSelect(
  clicks: readonly SyntheticClick[],
  filter: AnalyticsFilter,
  window: { start: number; end: number },
  now: number,
  traffic: 'counted' | 'human' | 'all' = 'counted',
) {
  const keys = ['domainId', ...analyticsDimensions] as const
  const filters = keys.filter((key) => filter[key] !== undefined)
  return clicks.filter(
    (event) =>
      event.at >= Math.max(window.start, now - analyticsRetention) &&
      event.at < Math.min(window.end, now) &&
      filters.every((key) => event[key] === filter[key]) &&
      (traffic === 'all' ||
        (traffic === 'human' || !filter.bots ? event.traffic === 'human' : event.traffic !== 'gate')),
  )
}
