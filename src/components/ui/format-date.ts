import { format } from 'date-fns'

// Dates and times in the viewer's time zone.
export const formatDate = (timestamp: number, withTime = false) => {
  if (!Number.isFinite(new Date(timestamp).getTime())) return 'Invalid date'
  return format(timestamp, withTime ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd')
}
