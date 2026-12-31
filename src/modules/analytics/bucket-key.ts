import { format } from 'date-fns'
import { tz } from '@date-fns/tz'
import type { AnalyticsBucket } from './analytics.schema'

// Formats an instant the way the bucket query does: "YYYY-MM-DD" or "YYYY-MM-DD HH:00" in a time zone.
export const bucketKey = (time: Date | number, bucket: AnalyticsBucket, timeZone: string) =>
  format(time, bucket === 'hour' ? 'yyyy-MM-dd HH:00' : 'yyyy-MM-dd', { in: tz(timeZone) })
