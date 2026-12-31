export const liveAnalyticsPeriods = [
  { minutes: 60, label: '1 hour', bucketMinutes: 1 },
  { minutes: 1440, label: '24 hours', bucketMinutes: 15 },
  { minutes: 10080, label: '7 days', bucketMinutes: 60 },
  { minutes: 43200, label: '30 days', bucketMinutes: 360 },
  { minutes: 129600, label: '90 days', bucketMinutes: 1440 },
] as const

export type LiveAnalyticsMinutes = (typeof liveAnalyticsPeriods)[number]['minutes']
export const liveAnalyticsDefaultMinutes = 10080

export function liveAnalyticsPeriod(minutes: number) {
  return liveAnalyticsPeriods.find((period) => period.minutes === minutes) ?? liveAnalyticsPeriods[2]
}
