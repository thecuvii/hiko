const clockOptions = {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'UTC',
} as const
const clock = new Intl.DateTimeFormat('en-US', clockOptions)
const secondsClock = new Intl.DateTimeFormat('en-US', { ...clockOptions, second: '2-digit' })
const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const yearDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatLiveAnalyticsTime(
  at: number,
  options: { date?: boolean; seconds?: boolean | 'same-day'; referenceAt?: number } = {},
) {
  const event = new Date(at)
  const reference = new Date(options.referenceAt ?? Date.now())
  const sameDay =
    event.getUTCFullYear() === reference.getUTCFullYear() &&
    event.getUTCMonth() === reference.getUTCMonth() &&
    event.getUTCDate() === reference.getUTCDate()
  const withDate = options.date ?? (options.referenceAt !== undefined && !sameDay)
  const seconds = options.seconds === 'same-day' ? sameDay : options.seconds
  const time = (seconds ? secondsClock : clock).format(at)
  if (!withDate) return time
  return `${(event.getUTCFullYear() === reference.getUTCFullYear() ? date : yearDate).format(at)} · ${time}`
}
