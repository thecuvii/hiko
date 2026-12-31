import { isValid, parseISO } from 'date-fns'
import { tz } from '@date-fns/tz'

// Whether a name is an IANA time zone the runtime knows.
export const validTimeZone = (timeZone: string) => isValid(parseISO('2000-01-01', { in: tz(timeZone) }))
