import { addDays, addHours, parse } from 'date-fns'
import { tz } from '@date-fns/tz'
import type { AnalyticsBucket } from './analytics.schema'

// The instants a run of chart buckets covers, from the start of the first to the end of the last, read in
// the time zone the buckets were made in.
export function bucketSpan(first: string, last: string, bucket: AnalyticsBucket, timeZone: string) {
  const zone = { in: tz(timeZone) }
  const read = (key: string) =>
    parse(key, bucket === 'hour' ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd', new Date(0), zone)
  const end = bucket === 'hour' ? addHours(read(last), 1, zone) : addDays(read(last), 1, zone)
  return { start: read(first).getTime(), end: end.getTime() }
}
