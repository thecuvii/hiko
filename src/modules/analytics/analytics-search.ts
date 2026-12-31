import { analyticsDimensions } from './analytics-dimensions'
import { analyticsRanges } from './analytics-ranges'
import { utmFilterValue } from './utm-filter-value'
import type { AnalyticsSelection } from './analytics.schema'

const text = (value: unknown) =>
  typeof value === 'string' && value.length > 0 && value.length <= 200 ? value : undefined
const day = (value: unknown) =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined

// Reads an analytics view from URL search parameters, dropping anything malformed.
export function analyticsSearch(search: Record<string, unknown>): AnalyticsSelection {
  const from = day(search.from)
  const to = day(search.to)
  const range = analyticsRanges.find((item) => item === search.range) ?? '7d'
  const custom = range === 'custom' && from !== undefined && to !== undefined
  return {
    range: range === 'custom' && !custom ? '7d' : range,
    from: custom ? from : undefined,
    to: custom ? to : undefined,
    domainId: text(search.domainId),
    bots: search.bots === true ? true : undefined,
    ...Object.fromEntries(
      analyticsDimensions.map((dimension) => {
        const value = search[dimension]
        return [
          dimension,
          dimension.startsWith('utm') ? (utmFilterValue(value) ? value : undefined) : text(value),
        ]
      }),
    ),
  }
}
