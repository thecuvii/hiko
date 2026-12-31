import { weekChange } from '@/modules/analytics/week-change'

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0)

// Orders links by 30-day clicks, or by how far the last 7 days moved from the 7 before in either direction
// (ties by the last 7 days' clicks, as Home's movers do). Links without clicks score zero; remaining ties keep
// their given, newest-first order.
export const rankLinks = (
  ids: readonly string[],
  series: Record<string, readonly number[]>,
  sort: 'clicks' | 'change',
) =>
  ids
    .map((id) => {
      const week = weekChange(series[id])
      return {
        id,
        score: sort === 'clicks' ? sum(series[id] ?? []) : Math.abs(week.change),
        clicks: week.clicks,
      }
    })
    .sort((a, b) => b.score - a.score || (sort === 'change' ? b.clicks - a.clicks : 0))
    .map((entry) => entry.id)
