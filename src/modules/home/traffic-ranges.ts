import type { AnalyticsRange } from '@/modules/analytics/analytics-ranges'

// The spans Home's Traffic widget switches between: the short label on the switch, the heading for the span and
// what its totals are compared with.
export const trafficRanges = [
  { value: '24h', label: '24h', heading: 'Last 24 hours', previous: 'the 24 hours before' },
  { value: '3d', label: '3d', heading: 'Last 3 days', previous: 'the 3 days before' },
  { value: '7d', label: '7d', heading: 'Last 7 days', previous: 'the 7 days before' },
  { value: '30d', label: '30d', heading: 'Last 30 days', previous: 'the 30 days before' },
] as const satisfies ReadonlyArray<{
  value: AnalyticsRange
  label: string
  heading: string
  previous: string
}>
