import { Effect, Result } from 'effect'
import { diagnoseFailure } from '@/server/diagnose-failure.server'
import { analyticsColumns } from './analytics-columns'
import { analyticsWhere, sqlTime } from './analytics-where.server'
import { cachedJson } from './cached-json.server'
import type { LiveAnalyticsFilter } from './live-analytics.schema'
import type { LiveAnalyticsSnapshot } from './live-analytics-snapshot'
import { runAnalyticsSql } from './run-analytics-sql.server'
import { hasValidCoordinates } from './has-valid-coordinates'
import { liveAnalyticsPeriod } from './live-analytics-period'

const number = (value: unknown) => (Number.isFinite(Number(value)) ? Number(value) : 0)
const coordinate = (value: unknown) =>
  typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN
const minute = 60_000
type Projection =
  | 'totals'
  | 'series'
  | 'recentSeries'
  | 'countries'
  | 'links'
  | 'referrers'
  | 'points'
  | 'recent'

const fillBuckets = (
  rows: ReadonlyArray<Record<string, unknown>>,
  start: number,
  end: number,
  bucketMinutes: number,
) => {
  const size = bucketMinutes * minute
  const first = Math.floor(start / size) * size
  const buckets = new Map(rows.map((row) => [number(row.bucket) * 1000, number(row.visits)]))
  return Array.from({ length: Math.ceil((end - first) / size) }, (_, index) => {
    const at = first + index * size
    return { at, clicks: buckets.get(at) ?? 0 }
  })
}

export const queryLiveAnalytics = (
  env: Cloudflare.Env,
  org: string,
  filter: LiveAnalyticsFilter,
  window: LiveAnalyticsSnapshot['window'],
) =>
  Effect.gen(function* () {
    const { country, linkId, referrer, device, traffic, outcome, latitude, longitude, hasCoordinates } =
      analyticsColumns
    const scope = `${analyticsWhere(org, { range: '90d', tz: 'UTC', domainId: filter.domainId, linkId: filter.linkId })} AND ${traffic} = 'human' AND (${outcome} IN ('default', 'ios', 'android') OR ${outcome} LIKE 'geo:%')`
    const where = `${scope} AND timestamp >= ${sqlTime(window.start)} AND timestamp < ${sqlTime(window.end)}`
    const recentStart = window.end - 5 * minute
    const recentWhere = `${scope} AND timestamp >= ${sqlTime(recentStart)} AND timestamp < ${sqlTime(window.end)}`
    const { bucketMinutes } = liveAnalyticsPeriod(window.minutes)
    const bucketSeconds = bucketMinutes * 60
    const counters = 'SUM(_sample_interval) AS visits, MAX(_sample_interval) AS sampling'
    const query = (projection: Projection, statement: string) =>
      cachedJson(
        JSON.stringify(['live-v4', org, filter, window, projection]),
        30,
        Effect.map(runAnalyticsSql(env, statement), (rows) =>
          rows === null ? null : { rows, generatedAt: Date.now() },
        ),
        (result) => result !== null,
      )
    const top = (projection: Projection, column: string) =>
      query(
        projection,
        `SELECT ${column} AS value, ${counters} FROM {table} WHERE ${where} GROUP BY value ORDER BY visits DESC, value ASC LIMIT 8`,
      )
    // A failed projection must not interrupt siblings before their successful work is cached.
    const { totals, series, recentSeries, countries, links, referrers, points, recent } = yield* Effect.all(
      {
        totals: query(
          'totals',
          `SELECT ${counters}, COUNT(DISTINCT ${country}) - MAX(if(${country} = 'unknown', 1, 0)) AS countries, COUNT(DISTINCT ${linkId}) AS links, MAX(toUnixTimestamp(timestamp)) AS latest FROM {table} WHERE ${where}`,
        ),
        series: query(
          'series',
          `SELECT intDiv(toUInt32(timestamp), ${bucketSeconds}) * ${bucketSeconds} AS bucket, ${counters} FROM {table} WHERE ${where} GROUP BY bucket ORDER BY bucket`,
        ),
        // Query the fixed recent window separately so long-history sampling does not define its rate.
        recentSeries: query(
          'recentSeries',
          `SELECT intDiv(toUInt32(timestamp), 60) * 60 AS bucket, ${counters}, MAX(toUnixTimestamp(timestamp)) AS latest FROM {table} WHERE ${recentWhere} GROUP BY bucket ORDER BY bucket`,
        ),
        countries: top('countries', country),
        links: top('links', linkId),
        referrers: top('referrers', referrer),
        points: query(
          'points',
          `SELECT ${latitude} AS lat, ${longitude} AS lng, ${country} AS country, ${counters}, MAX(toUnixTimestamp(timestamp)) AS latest, SUM(if(timestamp >= ${sqlTime(recentStart)}, _sample_interval, 0)) AS last5 FROM {table} WHERE ${where} AND ${hasCoordinates} = 1 AND ${latitude} >= -90 AND ${latitude} <= 90 AND ${longitude} >= -180 AND ${longitude} <= 180 GROUP BY lat, lng, country ORDER BY last5 DESC, visits DESC, lat ASC, lng ASC, country ASC LIMIT 500`,
        ),
        recent: query(
          'recent',
          `SELECT toUnixTimestamp(timestamp) AS at, ${linkId} AS link, ${country} AS country, ${device} AS device, ${referrer} AS referrer, _sample_interval AS sampling FROM {table} WHERE ${where} ORDER BY at DESC, link ASC, country ASC, device ASC, referrer ASC LIMIT 20`,
        ),
      },
      { concurrency: 'unbounded', mode: 'result' },
    ).pipe(Effect.flatMap((results) => Effect.fromResult(Result.all(results))))
    if (!totals || !series || !recentSeries || !countries || !links || !referrers || !points || !recent)
      return null
    const projections = [totals, series, recentSeries, countries, links, referrers, points, recent]
    const total = totals.rows[0]
    const visits = number(total?.visits)
    const recentClicks = recentSeries.rows.reduce((sum, row) => sum + number(row.visits), 0)
    const latest = Math.max(number(total?.latest), ...recentSeries.rows.map((row) => number(row.latest)))
    const dimensions = (projection: typeof countries) =>
      projection.rows.map((row) => ({ value: String(row.value ?? ''), visits: number(row.visits) }))
    const duplicates = new Map<string, number>()
    return {
      available: true,
      sampled: projections.some((projection) => projection.rows.some((row) => number(row.sampling) > 1)),
      // Reusing successful projections must not make their data appear newly fetched.
      generatedAt: Math.min(...projections.map((projection) => projection.generatedAt)),
      // A narrow query can observe a newer event than the sampled historical projection.
      latestEventAt: latest > 0 ? latest * 1000 : null,
      window,
      bucketMinutes,
      totals: {
        clicks: visits,
        clicksLast5Minutes: recentClicks,
        clicksPerMinute: recentClicks / 5,
        activeCountries: Math.max(0, number(total?.countries)),
        activeLinks: number(total?.links),
      },
      // SQL applies exact rolling bounds before bucketing; first and final buckets may be partial.
      series: fillBuckets(series.rows, window.start, window.end, bucketMinutes),
      recentSeries: fillBuckets(recentSeries.rows, recentStart, window.end, 1),
      countries: dimensions(countries),
      links: dimensions(links),
      referrers: dimensions(referrers),
      points: points.rows.flatMap((row) => {
        const lat = coordinate(row.lat)
        const lng = coordinate(row.lng)
        if (!hasValidCoordinates(lat, lng)) return []
        return [
          {
            lat: Math.round(lat),
            lng: Math.round(lng),
            country: String(row.country ?? ''),
            visits: number(row.visits),
            latestEventAt: number(row.latest) * 1000,
            clicksLast5Minutes: number(row.last5),
          },
        ]
      }),
      recent: recent.rows.map((row) => {
        const at = number(row.at) * 1000
        const link = String(row.link ?? '')
        const region = String(row.country ?? '')
        const client = String(row.device ?? '')
        const source = String(row.referrer ?? '')
        const fingerprint = JSON.stringify([at, link, region, client, source])
        const ordinal = duplicates.get(fingerprint) ?? 0
        duplicates.set(fingerprint, ordinal + 1)
        return {
          id: `${fingerprint}:${ordinal}`,
          at,
          linkId: link,
          country: region,
          device: client,
          referrer: source,
        }
      }),
    } satisfies LiveAnalyticsSnapshot
  }).pipe(Effect.tapError((error) => diagnoseFailure('analytics.live.query', error)))
