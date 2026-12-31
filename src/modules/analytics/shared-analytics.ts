import type { AnalyticsBucket, AnalyticsTotals } from './analytics.schema'
import type { AnalyticsDimension } from './analytics-dimensions'

export type SharedAnalyticsWindow = { start: number; end: number; bucket: AnalyticsBucket }
export type SharedAnalyticsScope = {
  domain: string | null
  link: string | null
  timeZone: string
  bots: boolean
  filters: Array<
    | { dimension: 'country'; label: string; countryCode: string | null }
    | { dimension: Exclude<AnalyticsDimension, 'linkId' | 'country'>; label: string }
  >
}
export type SharedAnalyticsReport = {
  status: 'active'
  scope: SharedAnalyticsScope
  window: SharedAnalyticsWindow
  expiresAt: number
  sampled: boolean
  current: AnalyticsTotals
  series: Array<{ bucket: string; visits: number; visitors: number }>
  breakdowns: Array<
    | { dimension: 'country'; items: Array<{ label: string; visits: number; countryCode: string | null }> }
    | { dimension: Exclude<AnalyticsDimension, 'country'>; items: Array<{ label: string; visits: number }> }
  >
}
export type SharedAnalytics =
  | SharedAnalyticsReport
  | { status: 'missing' | 'revoked' | 'expired' | 'unavailable' }
