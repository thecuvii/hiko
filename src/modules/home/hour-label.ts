import { bucketLabel } from '@/modules/analytics/bucket-label'

// An hourly bucket's axis label: its time, or the day's date at midnight.
export const hourLabel = (key: string) =>
  key.endsWith(' 00:00') ? bucketLabel(key.slice(0, 10), 'day', 'short') : key.slice(11)
