import { analyticsThresholds } from './analytics-thresholds'
import { weekChange } from './week-change'

// Links with enough clicks in the last 7 days that changed against the 7 days before, by the size of the
// change; an unchanged link never ranks as a mover.
// Ties keep a fixed order so the ranking never shuffles between equal links.
export function rankMovers(series: Record<string, number[]>) {
  return Object.entries(series)
    .flatMap(([id, daily]) => {
      const week = weekChange(daily)
      return week.clicks >= analyticsThresholds.moverWeeklyClicks && week.change !== 0
        ? [{ id, ...week, daily }]
        : []
    })
    .sort(
      (a, b) => Math.abs(b.change) - Math.abs(a.change) || b.clicks - a.clicks || a.id.localeCompare(b.id),
    )
}
