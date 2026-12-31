import { format } from 'date-fns'

// The value a datetime-local input shows for an instant, in the viewer's time zone.
export const toDateTimeLocal = (time: number | null) => {
  if (!time || !Number.isFinite(new Date(time).getTime())) return ''
  return format(time, "yyyy-MM-dd'T'HH:mm")
}
