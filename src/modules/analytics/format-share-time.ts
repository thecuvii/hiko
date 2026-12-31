import { format } from 'date-fns'
import { tz } from '@date-fns/tz'

export const formatShareTime = (timestamp: number, timeZone: string) =>
  format(timestamp, 'MMM d, yyyy HH:mm', { in: tz(timeZone) })
