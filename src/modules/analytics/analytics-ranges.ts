export const analyticsRanges = ['24h', '3d', '7d', '30d', '90d', 'custom'] as const
export type AnalyticsRange = (typeof analyticsRanges)[number]
