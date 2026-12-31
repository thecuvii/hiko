import type { ComponentProps } from 'react'
import { differenceInSeconds, format, formatDistanceStrict } from 'date-fns'
import { tz } from '@date-fns/tz'
import { useTimeZone } from './use-time-zone'
import { useNow } from './use-now'

// The shared clock lags real time by up to one tick, so a moment that far ahead of it is still just now.
const tick = 30_000

// A timestamp relative to now, kept current, with the exact time on hover. Compact, for narrow columns, it
// reads as "now", "2m", "1h" or "3d", then as the date past a week, and is announced in full.
export function RelativeTime({
  value,
  compact = false,
  ...props
}: Omit<ComponentProps<'time'>, 'children' | 'dateTime'> & { value: number; compact?: boolean }) {
  const now = useNow(tick)
  const timeZone = useTimeZone()
  const seconds = differenceInSeconds(value, now)
  const recent = seconds > -5 && seconds < tick / 1000
  const full = recent ? 'just now' : formatDistanceStrict(value, now, { addSuffix: true, in: tz(timeZone) })
  return (
    <time
      dateTime={new Date(value).toISOString()}
      title={new Date(value).toLocaleString('en-US', { timeZone })}
      aria-label={compact ? full : undefined}
      {...props}
    >
      {compact ? compactAge(-seconds, recent, () => format(value, 'MMM d', { in: tz(timeZone) })) : full}
    </time>
  )
}

function compactAge(age: number, recent: boolean, date: () => string) {
  if (recent || age < 60) return 'now'
  if (age < 3600) return `${Math.floor(age / 60)}m`
  if (age < 86_400) return `${Math.floor(age / 3600)}h`
  if (age < 7 * 86_400) return `${Math.floor(age / 86_400)}d`
  return date()
}
