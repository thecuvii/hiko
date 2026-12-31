import { addDays, format } from 'date-fns'

// A calendar day ("YYYY-MM-DD") in the viewer's time zone, offset by whole days from an instant.
export const localDay = (time: number, days = 0) => format(addDays(time, days), 'yyyy-MM-dd')
