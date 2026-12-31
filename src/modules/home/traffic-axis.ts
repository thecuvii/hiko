import type { AnalyticsBucket } from '@/modules/analytics/analytics.schema'
import { bucketLabel } from '@/modules/analytics/bucket-label'
import { hourLabel } from './hour-label'

// Where Traffic's axis is labelled. Hours over several days are labelled once per day at the middle of what the
// span holds of it; a single day of hours, or days, is labelled per bucket.
export function trafficAxis(keys: readonly string[], bucket: AnalyticsBucket) {
  const last = keys.at(-1) ?? ''
  // Where each day starts among the keys and how many hours of it they hold, in one pass.
  const spans = new Map<string, { first: number; count: number }>()
  keys.forEach((key, index) => {
    const day = spans.get(key.slice(0, 10))
    if (day) day.count += 1
    else spans.set(key.slice(0, 10), { first: index, count: 1 })
  })
  const days = [...spans.keys()]
  if (bucket === 'hour' && days.length > 2) {
    const today = last.slice(0, 10)
    return {
      ticks: days.map((day) => {
        const { first, count } = spans.get(day)!
        return {
          key: day,
          at: first + count / 2,
          label: bucketLabel(day, 'day', 'short'),
          current: day === today,
        }
      }),
    }
  }
  return {
    ticks: keys.map((key, index) => ({
      key,
      at: index + 0.5,
      label: bucket === 'hour' ? hourLabel(key) : bucketLabel(key, 'day', 'short'),
      current: index === keys.length - 1,
    })),
  }
}
