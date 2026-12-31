import { addDays, format, startOfDay } from 'date-fns'
import { tz } from '@date-fns/tz'
import { analyticsRetention } from './analytics-retention'

// Custom ranges start at a local midnight that is still inside the reporting window.
export function analyticsDateBounds(now: number, timeZone: string) {
  const zone = { in: tz(timeZone) }
  const cutoff = now - analyticsRetention
  const midnight = startOfDay(cutoff, zone)
  const earliest = midnight.getTime() < cutoff ? addDays(midnight, 1, zone) : midnight
  return { min: format(earliest, 'yyyy-MM-dd', zone), max: format(now, 'yyyy-MM-dd', zone) }
}
