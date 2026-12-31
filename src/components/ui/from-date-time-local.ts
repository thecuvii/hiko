import { parseISO } from 'date-fns'

// The instant a datetime-local input's value names, in the viewer's time zone; null when empty.
export const fromDateTimeLocal = (value: string) => (value ? parseISO(value).getTime() : null)
