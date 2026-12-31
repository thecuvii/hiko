import { Context, Effect } from 'effect'
import { AppError } from '@/server/app-error'
import type { AnalyticsDimension } from './analytics-dimensions'
import type { RouteOutcome } from './route-outcome'
import type { UtmSnapshot } from './snapshot-utm'
import type { AnalyticsBucket, AnalyticsFilter, AnalyticsTotals } from './analytics.schema'
import type { LiveAnalyticsFilter } from './live-analytics.schema'
import type { LiveAnalyticsSnapshot } from './live-analytics-snapshot'

export type Click = {
  organizationId: string
  domainId: string
  linkId: string
  ip: string
  userAgent: string
  country: string
  referrer: string
  outcome: RouteOutcome
  utm: UtmSnapshot
  // Cloudflare coordinates rounded to whole degrees; null when that axis is unavailable or invalid.
  latitude: number | null
  longitude: number | null
  // Cloudflare's city and IANA time zone for the request; empty when unknown.
  city: string
  timeZone: string
}
export type AnalyticsResult = {
  available: boolean
  // Some counts were estimated from sampled data.
  sampled: boolean
  bucket: AnalyticsBucket
  current: AnalyticsTotals
  // Null when the period before is older than the retained data.
  previous: AnalyticsTotals | null
  // Bot and link-preview requests in the current period; other numbers include them only when asked.
  excluded: number
  series: Array<{ bucket: string; visits: number; visitors: number }>
  // Clicks in the period before, bucket by bucket at the same offset into its span, aligned with series. Null
  // unless the filter asks for it, or when the period before is not retained.
  previousSeries: number[] | null
  breakdowns: Record<AnalyticsDimension, Array<{ value: string; visits: number }>>
}
// One recent visit, newest first; never an IP or a full user agent.
export type ClickEvent = {
  at: number
  linkId: string
  country: string
  device: string
  os: string
  browser: string
  referrer: string
  outcome: string
  // Empty for visits recorded before cities and time zones were.
  city: string
  timeZone: string
}
// Each stage keeps its five largest values; null folds every other value together before counting.
export type FlowRow = { source: string | null; linkId: string | null; third: string | null; visits: number }
export type CompareDimension = 'referrer' | 'country' | 'device' | 'browser' | 'os' | 'linkId' | 'outcome'
export type CompareRow = { dimension: CompareDimension; value: string; selected: number; baseline: number }
type Span = { start: number; end: number }
export class Analytics extends Context.Service<
  Analytics,
  {
    record: (click: Click) => Effect.Effect<void, AppError>
    live: (
      org: string,
      filter: LiveAnalyticsFilter,
      window: LiveAnalyticsSnapshot['window'],
    ) => Effect.Effect<LiveAnalyticsSnapshot | null, AppError>
    summary: (
      org: string,
      filter: AnalyticsFilter,
      window: {
        start: number
        end: number
        previous: number | null
        bucket: AnalyticsBucket
        fixed?: boolean
      },
    ) => Effect.Effect<AnalyticsResult, AppError>
    // Human visits per link and calendar day in the time zone over the last 30 days, oldest first and today
    // last; links without visits are left out. Null when analytics are not available.
    daily: (org: string, timeZone: string) => Effect.Effect<Record<string, number[]> | null, AppError>
    // The latest human visits within retention, newest first; about a minute behind.
    recent: (
      org: string,
      filter: AnalyticsFilter,
      limit: number,
    ) => Effect.Effect<ClickEvent[] | null, AppError>
    flow: (
      org: string,
      filter: AnalyticsFilter,
      window: Span,
      third: 'route' | 'country' | null,
    ) => Effect.Effect<FlowRow[] | null, AppError>
    // Visits per value of each dimension in a selected span and a baseline span.
    compare: (
      org: string,
      filter: AnalyticsFilter,
      selected: Span,
      baseline: Span,
    ) => Effect.Effect<CompareRow[] | null, AppError>
    // Visits per country in a span, each country by ISO 3166-1 alpha-2 code.
    countries: (
      org: string,
      filter: AnalyticsFilter,
      window: Span,
    ) => Effect.Effect<Array<{ country: string; visits: number }> | null, AppError>
    // Human visits per route outcome for one link.
    outcomes: (
      org: string,
      linkId: string,
      window: Span,
    ) => Effect.Effect<Array<{ outcome: string; visits: number }> | null, AppError>
  }
>()('hiko/Analytics') {}
