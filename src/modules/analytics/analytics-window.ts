import { addDays, addHours, milliseconds, parseISO, startOfDay, startOfHour } from 'date-fns'
import { tz } from '@date-fns/tz'
import type { AnalyticsBucket, AnalyticsFilter } from './analytics.schema'
import { analyticsRetention } from './analytics-retention'
import { validTimeZone } from '@/server/valid-time-zone'

type Zone = { in: ReturnType<typeof tz> }

// Presets end now and start on a bucket boundary in the time zone, so the last 7 days chart as seven days
// (six whole ones and today so far) rather than parts of eight, and the last 24 hours and 3 days in hours.
const presets = {
  '24h': (now: number, zone: Zone) => startOfHour(addHours(now, -23, zone), zone).getTime(),
  '3d': (now: number, zone: Zone) => startOfHour(addHours(now, -71, zone), zone).getTime(),
  '7d': (now: number, zone: Zone) => startOfDay(addDays(now, -6, zone), zone).getTime(),
  '30d': (now: number, zone: Zone) => startOfDay(addDays(now, -29, zone), zone).getTime(),
  '90d': (now: number, zone: Zone) => startOfDay(addDays(now, -89, zone), zone).getTime(),
}
const hourlyUpTo = milliseconds({ days: 3 })
// The most hourly buckets a summary returns, a month of hours.
const mostHours = 31 * 24

// Spans up to three days chart in hours and longer ones in days, unless the filter asks for a bucket; asked
// hours fall back to days past mostHours. The period before is compared only while it is still retained.
const frame = (start: number, end: number, now: number, requested: AnalyticsFilter['bucket']) => {
  const span = end - start
  const bucket: AnalyticsBucket =
    requested === 'day'
      ? 'day'
      : span <= hourlyUpTo || (requested === 'hour' && span <= milliseconds({ hours: mostHours }))
        ? 'hour'
        : 'day'
  return { start, end, previous: start - span >= now - analyticsRetention ? start - span : null, bucket }
}

// The time span a filter covers, the equally long span before it when retained, and how it is bucketed.
// Custom days start at midnight in the filter's time zone. Returns null for an unknown time zone or an impossible range.
export function analyticsWindow(
  filter: Pick<AnalyticsFilter, 'range' | 'from' | 'to' | 'tz' | 'bucket'>,
  now: number,
) {
  if (!validTimeZone(filter.tz)) return null
  const zone = { in: tz(filter.tz) }
  if (filter.range !== 'custom') return frame(presets[filter.range](now, zone), now, now, filter.bucket)
  if (!filter.from || !filter.to || filter.from > filter.to) return null
  const start = parseISO(filter.from, zone).getTime()
  const end = Math.min(now, addDays(parseISO(filter.to, zone), 1).getTime())
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < now - analyticsRetention || start >= end)
    return null
  return frame(start, end, now, filter.bucket)
}
