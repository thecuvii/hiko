import { Context, Effect } from 'effect'
import { format, startOfDay, subDays } from 'date-fns'
import { tz } from '@date-fns/tz'
import type { AppError } from '@/server/app-error'
import type { Analytics } from './analytics.service.server'
import type { CompareDimension, CompareRow, FlowRow } from './analytics.service.server'
import type { AnalyticsFilter } from './analytics.schema'
import type { SyntheticClick } from './synthetic-click'
import { analyticsRetention } from './analytics-retention'
import { bucketKey } from './bucket-key'
import { requireTimeZone } from '@/server/require-time-zone'
import { syntheticCounts } from './synthetic-counts'
import { syntheticLive } from './synthetic-live'
import { syntheticSelect } from './synthetic-select'
import { syntheticSummary } from './synthetic-summary'

type Service = Context.Service.Shape<typeof Analytics>
// The invented visits that answer a query in this scope, or null to ask the original provider.
export type SyntheticSource = (
  org: string,
  scope: { domainId?: string; linkId?: string },
) => Effect.Effect<readonly SyntheticClick[] | null, AppError>
const compared: CompareDimension[] = ['referrer', 'country', 'device', 'browser', 'os', 'linkId', 'outcome']
const baseFilter: AnalyticsFilter = { range: '90d', tz: 'UTC' }
const flow = (events: SyntheticClick[], third: 'route' | 'country' | null): FlowRow[] => {
  const sources = new Set(syntheticCounts(events, 'referrer', 5).map((row) => row.value))
  const links = new Set(syntheticCounts(events, 'linkId', 5).map((row) => row.value))
  const lastDimension = third === 'route' ? 'outcome' : 'country'
  const last = new Set(syntheticCounts(events, lastDimension, 5).map((row) => row.value))
  const groups = new Map<string, FlowRow>()
  for (const event of events) {
    const row: FlowRow = {
      source: sources.has(event.referrer) ? event.referrer : null,
      linkId: links.has(event.linkId) ? event.linkId : null,
      third: third ? (last.has(event[lastDimension]) ? event[lastDimension] : null) : '',
      visits: 0,
    }
    const key = JSON.stringify([row.source, row.linkId, row.third])
    const value = groups.get(key) ?? row
    value.visits++
    groups.set(key, value)
  }
  return [...groups.values()]
}

// Answers from invented visits wherever the source has them; every other call, and every recorded click,
// keeps the original provider.
export function syntheticAnalytics(original: Service, source: SyntheticSource): Service {
  const answer = <A>(
    org: string,
    scope: { domainId?: string; linkId?: string },
    synthetic: (clicks: readonly SyntheticClick[], now: number) => A,
    fallback: () => Effect.Effect<A, AppError>,
  ) =>
    Effect.flatMap(source(org, scope), (clicks) =>
      clicks ? Effect.sync(() => synthetic(clicks, Date.now())) : fallback(),
    )
  return {
    record: original.record,
    summary: (org, filter, window) =>
      answer(
        org,
        filter,
        (clicks, now) => syntheticSummary(clicks, filter, window, now),
        () => original.summary(org, filter, window),
      ),
    live: (org, filter, window) =>
      answer(
        org,
        filter,
        (clicks, now) => syntheticLive(clicks, filter, window, now),
        () => original.live(org, filter, window),
      ),
    daily: (org, timeZone) =>
      Effect.flatMap(source(org, {}), (clicks) => {
        if (!clicks) return original.daily(org, timeZone)
        return Effect.andThen(
          requireTimeZone(timeZone),
          Effect.sync(() => {
            const now = Date.now()
            const zone = { in: tz(timeZone) }
            const start = startOfDay(subDays(now, 29, zone), zone).getTime()
            const days = Array.from({ length: 30 }, (_, index) =>
              format(subDays(now, 29 - index, zone), 'yyyy-MM-dd', zone),
            )
            const series: Record<string, number[]> = {}
            for (const event of syntheticSelect(clicks, baseFilter, { start, end: now }, now, 'human')) {
              const index = days.indexOf(bucketKey(event.at, 'day', timeZone))
              if (index < 0) continue
              series[event.linkId] ??= days.map(() => 0)
              series[event.linkId][index]++
            }
            return series
          }),
        )
      }),
    recent: (org, filter, limit) =>
      answer(
        org,
        filter,
        (clicks, now) =>
          syntheticSelect(clicks, filter, { start: now - analyticsRetention, end: now }, now, 'human')
            .slice(-Math.min(50, Math.max(1, Math.floor(limit))))
            .reverse()
            .map(({ at, linkId, country, device, os, browser, referrer, outcome, city, timeZone }) => ({
              at,
              linkId,
              country,
              device,
              os,
              browser,
              referrer,
              outcome,
              city,
              timeZone,
            })),
        () => original.recent(org, filter, limit),
      ),
    flow: (org, filter, window, third) =>
      answer(
        org,
        filter,
        (clicks, now) => flow(syntheticSelect(clicks, filter, window, now), third),
        () => original.flow(org, filter, window, third),
      ),
    compare: (org, filter, selected, baseline) =>
      answer(
        org,
        filter,
        (clicks, now) => {
          const current = syntheticSelect(clicks, filter, selected, now)
          const before = syntheticSelect(clicks, filter, baseline, now)
          return compared.flatMap((dimension) => {
            const totals = new Map<string, CompareRow>()
            for (const [period, events] of [
              ['selected', current],
              ['baseline', before],
            ] as const) {
              for (const { value, visits } of syntheticCounts(events, dimension)) {
                const row = totals.get(value) ?? { dimension, value, selected: 0, baseline: 0 }
                row[period] += visits
                totals.set(value, row)
              }
            }
            return [...totals.values()]
          })
        },
        () => original.compare(org, filter, selected, baseline),
      ),
    countries: (org, filter, window) =>
      answer(
        org,
        filter,
        (clicks, now) =>
          syntheticCounts(syntheticSelect(clicks, filter, window, now), 'country').map(
            ({ value, visits }) => ({
              country: value,
              visits,
            }),
          ),
        () => original.countries(org, filter, window),
      ),
    outcomes: (org, linkId, window) =>
      answer(
        org,
        { linkId },
        (clicks, now) => {
          const events = syntheticSelect(clicks, { ...baseFilter, linkId }, window, now, 'all').filter(
            (event) =>
              event.traffic === 'human' ||
              event.outcome === 'preview' ||
              event.outcome === 'password' ||
              event.outcome === 'expired',
          )
          return syntheticCounts(events, 'outcome').map(({ value, visits }) => ({ outcome: value, visits }))
        },
        () => original.outcomes(org, linkId, window),
      ),
  }
}
