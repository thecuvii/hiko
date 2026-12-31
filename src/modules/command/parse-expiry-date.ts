import { endOfDay, isValid, parse } from 'date-fns'
import { tz } from '@date-fns/tz'

// The end of a typed date such as "2026-12-31" in the time zone, or null when the text is not a real date.
export const parseExpiryDate = (text: string, timeZone: string) => {
  const date = text.trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const zone = { in: tz(timeZone) }
  // Rejects dates that roll over, such as February 30, and unknown time zones.
  const start = parse(date, 'yyyy-MM-dd', Date.now(), zone)
  return isValid(start) ? endOfDay(start, zone).getTime() : null
}
