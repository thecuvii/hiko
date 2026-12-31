import type { LiveAnalyticsResult } from './live-analytics-result'

// Provider results keep recorded dimension values; the application adds organization-scoped link labels.
export type LiveAnalyticsSnapshot = Omit<
  LiveAnalyticsResult,
  'countries' | 'links' | 'referrers' | 'recent'
> & {
  countries: Array<{ value: string; visits: number }>
  links: Array<{ value: string; visits: number }>
  referrers: Array<{ value: string; visits: number }>
  recent: Array<{
    id: string
    at: number
    linkId: string
    country: string
    device: string
    referrer: string
  }>
}
