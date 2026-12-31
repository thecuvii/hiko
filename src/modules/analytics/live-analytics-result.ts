import type { AnalyticsItem } from './analytics.schema'
import type { LiveAnalyticsMinutes } from './live-analytics-period'

// A rolling snapshot of successful human redirects. Recent records are observed samples, not an event log.
export type LiveAnalyticsResult = {
  available: boolean
  sampled: boolean
  generatedAt: number
  latestEventAt: number | null
  window: { start: number; end: number; minutes: LiveAnalyticsMinutes }
  bucketMinutes: number
  totals: {
    clicks: number
    clicksLast5Minutes: number
    clicksPerMinute: number
    activeCountries: number
    activeLinks: number
  }
  series: Array<{ at: number; clicks: number }>
  // Calendar-minute buckets restricted to [window.end - 5 minutes, window.end).
  recentSeries: Array<{ at: number; clicks: number }>
  countries: AnalyticsItem[]
  links: AnalyticsItem[]
  referrers: AnalyticsItem[]
  points: Array<{
    lat: number
    lng: number
    country: string
    visits: number
    latestEventAt: number
    clicksLast5Minutes: number
  }>
  recent: Array<{
    // A row fingerprint and duplicate ordinal for rendering; not an upstream event ID or replay cursor.
    id: string
    at: number
    linkId: string
    link: string
    // Destination site icon through the authorized, organization-scoped favicon endpoint.
    faviconSrc: string | null
    country: string
    countryLabel: string
    device: string
    referrer: string
    // Source site icon; unknown or invalid source hostnames do not issue an image request.
    referrerFaviconSrc: string | null
  }>
}
