import type { SyntheticClick } from './synthetic-click'
import type { AnalyticsDimension } from './analytics-dimensions'

// Sorting matches Analytics Engine's stable visits-descending, value-ascending rankings.
export function syntheticCounts(
  events: readonly SyntheticClick[],
  dimension: AnalyticsDimension | 'outcome',
  limit = Infinity,
) {
  const counts = new Map<string, number>()
  for (const event of events) {
    const value = event[dimension]
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts]
    .map(([value, visits]) => ({ value, visits }))
    .sort((a, b) => b.visits - a.visits || a.value.localeCompare(b.value))
    .slice(0, limit)
}
