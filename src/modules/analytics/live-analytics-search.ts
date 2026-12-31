import type { SearchSchemaInput } from '@tanstack/react-router'
import type { LiveAnalyticsSelection } from './live-analytics-selection'
import { liveAnalyticsPeriods } from './live-analytics-period'

const identifier = (value: unknown) =>
  typeof value === 'string' && value.length > 0 && value.length <= 200 ? value : undefined

export function liveAnalyticsSearch(
  search: Record<string, unknown> & SearchSchemaInput,
): Omit<LiveAnalyticsSelection, 'minutes'> & { minutes?: LiveAnalyticsSelection['minutes'] } {
  const minutes = Number(search.minutes)
  return {
    minutes: liveAnalyticsPeriods.find((period) => period.minutes === minutes)?.minutes,
    domainId: identifier(search.domainId),
    linkId: identifier(search.linkId),
  }
}
