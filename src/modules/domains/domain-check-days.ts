import { differenceInCalendarDays, format, subDays } from 'date-fns'
import { tz } from '@date-fns/tz'
import type { DomainCheckCount } from './domain.repository.server'
import type { DomainCheckDay } from './domain-view'

// One entry per calendar day in the time zone from the day the domain was created, at most the last 30, oldest
// first and today last; days without checks count zero.
export const domainCheckDays = (
  counts: ReadonlyArray<Omit<DomainCheckCount, 'domainId'>>,
  createdAt: number,
  now: number,
  timeZone: string,
): DomainCheckDay[] => {
  const zone = { in: tz(timeZone) }
  const length = Math.min(30, Math.max(1, differenceInCalendarDays(now, createdAt, zone) + 1))
  const days = Array.from({ length }, (_, index) => ({
    day: format(subDays(now, length - 1 - index, zone), 'yyyy-MM-dd', zone),
    ok: 0,
    failed: 0,
    pending: 0,
  }))
  for (const count of counts) {
    const day = days.find((entry) => entry.day === format(count.at, 'yyyy-MM-dd', zone))
    if (!day) continue
    day.ok += count.ok
    day.failed += count.failed
    day.pending += count.pending
  }
  return days
}
