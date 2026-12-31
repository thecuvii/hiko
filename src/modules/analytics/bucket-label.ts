import { addHours, format, parse } from 'date-fns'
import { tz } from '@date-fns/tz'
import type { AnalyticsBucket } from './analytics.schema'

// Bucket keys are already local wall-clock times, so they are read and written as UTC to stay unchanged.
const utc = { in: tz('UTC') }

export function bucketLabel(key: string, bucket: AnalyticsBucket, detail: 'short' | 'long') {
  const time = parse(key, bucket === 'hour' ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd', 0, utc)
  const day = format(time, detail === 'short' ? 'MMM d' : 'EEE, MMM d', utc)
  if (bucket === 'day') return day
  const hour = format(time, 'HH:00', utc)
  return detail === 'short' ? `${day}, ${hour}` : `${day}, ${hour}–${format(addHours(time, 1), 'HH:00', utc)}`
}
