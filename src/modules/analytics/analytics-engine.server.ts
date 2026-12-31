import { Effect, Layer, Option } from 'effect'
import { format, startOfDay, startOfMinute, subDays } from 'date-fns'
import { tz } from '@date-fns/tz'
import { createRequestLogger } from 'evlog'
import { attempt } from '@/server/attempt'
import { LoggerContext } from '@/server/logger-context.server'
import { analyticsColumns } from './analytics-columns'
import { analyticsFlow } from './analytics-flow.server'
import { analyticsDimensions } from './analytics-dimensions'
import { analyticsDimensionExpression } from './analytics-dimension-expression.server'
import { utmDimensions } from './utm-dimensions'
import type { AnalyticsDimension } from './analytics-dimensions'
import { Analytics } from './analytics.service.server'
import type { AnalyticsResult, CompareDimension } from './analytics.service.server'
import { analyticsWhere, sqlString, sqlTime } from './analytics-where.server'
import { analyticsRetention } from './analytics-retention'
import { cachedJson } from './cached-json.server'
import { fillSeries } from './fill-series'
import { parseUserAgent } from './parse-user-agent'
import { referrerHost } from './referrer-host'
import { runAnalyticsSql } from './run-analytics-sql.server'
import { trafficClass } from './traffic-class'
import { requireTimeZone } from '@/server/require-time-zone'
import { visitorKey } from './visitor-key.server'
import { queryLiveAnalytics } from './query-live-analytics.server'
import { hasValidCoordinates } from './has-valid-coordinates'

const { visitor, linkId } = analyticsColumns
const compared: CompareDimension[] = ['referrer', 'country', 'device', 'browser', 'os', 'linkId', 'outcome']
const human = `${trafficClass} = 'human'`
// Every recorded request except gates: password pages and expired links, which never reach a destination.
const requests = `${trafficClass} != 'gate'`
export const visitorExpression = `COUNT(DISTINCT ${visitor}) - MAX(if(${visitor} = '', 1, 0))`
const counters = `SUM(_sample_interval) AS visits, ${visitorExpression} AS visitors, MAX(_sample_interval) AS sampling`
const number = (value: unknown) => (Number.isFinite(Number(value)) ? Number(value) : 0)

export const analyticsEngineLayer = (env: Cloudflare.Env) =>
  Layer.succeed(Analytics, {
    live: (org, filter, window) => queryLiveAnalytics(env, org, filter, window),
    record: (click) =>
      attempt(async () => {
        const client = parseUserAgent(click.userAgent)
        const hasCoordinates = hasValidCoordinates(click.latitude, click.longitude)
        env.ANALYTICS.writeDataPoint({
          indexes: [click.organizationId],
          // Order follows analyticsColumns.
          blobs: [
            click.organizationId,
            click.domainId,
            click.linkId,
            env.VISITOR_HASH_SECRET
              ? await visitorKey(env.VISITOR_HASH_SECRET, click.organizationId, click.ip)
              : '',
            click.country || 'unknown',
            client.device,
            referrerHost(click.referrer),
            client.browser,
            client.os,
            // Password pages and expired links are gates that never reach a destination, not visits.
            click.outcome === 'password' || click.outcome === 'expired' ? 'gate' : client.traffic,
            click.outcome,
            ...utmDimensions.map((dimension) => click.utm[dimension]),
            click.city,
            click.timeZone,
          ],
          doubles: [
            1,
            hasCoordinates ? (click.latitude ?? 0) : 0,
            hasCoordinates ? (click.longitude ?? 0) : 0,
            hasCoordinates ? 1 : 0,
          ],
        })
      }).pipe(
        Effect.tap(() =>
          // A missing secret loses unique visitors, never the click itself.
          env.VISITOR_HASH_SECRET
            ? Effect.void
            : Effect.flatMap(Effect.serviceOption(LoggerContext), (context) =>
                Effect.sync(() => {
                  const log = Option.isSome(context)
                    ? context.value
                    : createRequestLogger({ requestId: crypto.randomUUID() })
                  log.setLevel('warn')
                  log.set({ operation: 'analytics.record', visitorSecretMissing: true })
                  if (Option.isNone(context)) log.emit()
                }),
              ),
        ),
      ),
    summary: (org, filter, window) =>
      cachedJson(
        // Shared reports use exact immutable bounds and never collide with rolling management reports.
        JSON.stringify(
          window.fixed ? ['shared', org, filter, window] : [org, filter, startOfMinute(window.end).getTime()],
        ),
        60,
        Effect.gen(function* () {
          const where = analyticsWhere(org, filter)
          const current = `timestamp >= ${sqlTime(window.start)} AND timestamp < ${sqlTime(window.end)}`
          const counting = `${where} AND ${filter.bots ? requests : human}`
          const counted = `${counting} AND ${current}`
          const format = window.bucket === 'hour' ? '%Y-%m-%d %H:00' : '%Y-%m-%d'
          // The period before is bucketed after shifting it forward by one span, so its buckets line up with these.
          const shift = window.previous === null ? 0 : Math.round((window.start - window.previous) / 1000)
          const [totals, bots, series, previousSeries, ...breakdowns] = yield* Effect.all(
            [
              // Visitors are counted once per period across every traffic class included.
              runAnalyticsSql(
                env,
                `SELECT if(timestamp >= ${sqlTime(window.start)}, 'current', 'previous') AS period, ${counters} FROM {table} WHERE ${counting} AND timestamp >= ${sqlTime(window.previous ?? window.start)} AND timestamp < ${sqlTime(window.end)} GROUP BY period`,
              ),
              runAnalyticsSql(
                env,
                `SELECT SUM(_sample_interval) AS visits FROM {table} WHERE ${where} AND ${current} AND ${trafficClass} NOT IN ('human', 'gate')`,
              ),
              runAnalyticsSql(
                env,
                `SELECT formatDateTime(timestamp, '${format}', ${sqlString(filter.tz)}) AS bucket, ${counters} FROM {table} WHERE ${counted} GROUP BY bucket ORDER BY bucket`,
              ),
              window.previous === null || !filter.previousSeries
                ? Effect.succeed(null)
                : runAnalyticsSql(
                    env,
                    `SELECT formatDateTime(toDateTime(toUnixTimestamp(timestamp) + ${shift}), '${format}', ${sqlString(filter.tz)}) AS bucket, SUM(_sample_interval) AS visits FROM {table} WHERE ${counting} AND timestamp >= ${sqlTime(window.previous)} AND timestamp < ${sqlTime(window.start)} GROUP BY bucket`,
                  ),
              ...analyticsDimensions.map((dimension) =>
                runAnalyticsSql(
                  env,
                  `SELECT ${analyticsDimensionExpression(dimension)} AS value, SUM(_sample_interval) AS visits FROM {table} WHERE ${counted} GROUP BY value ORDER BY visits DESC, value ASC LIMIT 10`,
                ),
              ),
            ],
            { concurrency: 'unbounded' },
          )
          if (!totals || !series) return { ...unavailable, bucket: window.bucket }
          const period = (name: string) => {
            const row = totals.find((item) => item.period === name)
            return { visits: number(row?.visits), visitors: number(row?.visitors) }
          }
          const rows = (dimension: AnalyticsDimension) =>
            (breakdowns[analyticsDimensions.indexOf(dimension)] ?? []).map((row) => ({
              value: String(row.value ?? ''),
              visits: number(row.visits),
            }))
          const filled = fillSeries(
            series.map((row) => ({
              bucket: String(row.bucket),
              visits: number(row.visits),
              visitors: number(row.visitors),
            })),
            window,
            filter.tz,
          )
          const previousVisits = new Map(
            (previousSeries ?? []).map((row) => [String(row.bucket), number(row.visits)]),
          )
          const result: AnalyticsResult = {
            available: true,
            sampled: [...totals, ...series].some((row) => number(row.sampling) > 1),
            bucket: window.bucket,
            current: period('current'),
            previous: window.previous === null ? null : period('previous'),
            excluded: number(bots?.[0]?.visits),
            series: filled,
            previousSeries:
              window.previous === null || !filter.previousSeries || !previousSeries
                ? null
                : filled.map((row) => previousVisits.get(row.bucket) ?? 0),
            breakdowns: {
              linkId: rows('linkId'),
              referrer: rows('referrer'),
              country: rows('country'),
              device: rows('device'),
              browser: rows('browser'),
              os: rows('os'),
              utmSource: rows('utmSource'),
              utmMedium: rows('utmMedium'),
              utmCampaign: rows('utmCampaign'),
              utmTerm: rows('utmTerm'),
              utmContent: rows('utmContent'),
            },
          }
          return result
        }),
        (result) => result.available,
      ),
    recent: (org, filter, limit) => {
      const columns = analyticsColumns
      const since = sqlTime(Date.now() - analyticsRetention)
      // Analytics Engine sorts only by selected columns; ordering by the unselected timestamp is rejected.
      return Effect.map(
        runAnalyticsSql(
          env,
          `SELECT toUnixTimestamp(timestamp) AS at, ${columns.linkId} AS link, ${columns.country} AS country, ${columns.device} AS device, ${columns.os} AS os, ${columns.browser} AS browser, ${columns.referrer} AS referrer, ${columns.outcome} AS outcome, ${columns.city} AS city, ${columns.timeZone} AS timeZone FROM {table} WHERE ${analyticsWhere(org, filter)} AND ${human} AND timestamp >= ${since} ORDER BY at DESC LIMIT ${Math.min(50, Math.max(1, Math.floor(limit)))}`,
        ),
        (rows) =>
          rows &&
          rows.map((row) => ({
            at: number(row.at) * 1000,
            linkId: String(row.link ?? ''),
            country: String(row.country ?? ''),
            device: String(row.device ?? ''),
            os: String(row.os ?? ''),
            browser: String(row.browser ?? ''),
            referrer: String(row.referrer ?? ''),
            outcome: String(row.outcome ?? ''),
            city: String(row.city ?? ''),
            timeZone: String(row.timeZone ?? ''),
          })),
      )
    },
    flow: (org, filter, window, third) => analyticsFlow(env, org, filter, window, third),
    compare: (org, filter, selected, baseline) => {
      const counting = `${analyticsWhere(org, filter)} AND ${filter.bots ? requests : human}`
      const inSpan = ({ start, end }: { start: number; end: number }) =>
        `(timestamp >= ${sqlTime(start)} AND timestamp < ${sqlTime(end)})`
      return Effect.map(
        Effect.all(
          compared.map((dimension) =>
            runAnalyticsSql(
              env,
              `SELECT ${analyticsColumns[dimension]} AS value, if(timestamp >= ${sqlTime(selected.start)}, 'selected', 'baseline') AS period, SUM(_sample_interval) AS visits FROM {table} WHERE ${counting} AND (${inSpan(selected)} OR ${inSpan(baseline)}) GROUP BY value, period ORDER BY visits DESC LIMIT 1000`,
            ),
          ),
          { concurrency: 'unbounded' },
        ),
        (results) => {
          if (results.some((rows) => rows === null)) return null
          return compared.flatMap((dimension, index) => {
            const totals = new Map<string, { selected: number; baseline: number }>()
            for (const row of results[index] ?? []) {
              const value = String(row.value ?? '')
              const entry = totals.get(value) ?? { selected: 0, baseline: 0 }
              entry[row.period === 'selected' ? 'selected' : 'baseline'] += number(row.visits)
              totals.set(value, entry)
            }
            return [...totals].map(([value, counts]) => ({ dimension, value, ...counts }))
          })
        },
      )
    },
    countries: (org, filter, window) =>
      cachedJson(
        JSON.stringify([
          'country-visits',
          org,
          filter,
          startOfMinute(window.end).getTime(),
          startOfMinute(window.start).getTime(),
        ]),
        60,
        Effect.map(
          runAnalyticsSql(
            env,
            `SELECT ${analyticsColumns.country} AS country, SUM(_sample_interval) AS visits FROM {table} WHERE ${analyticsWhere(org, filter)} AND ${filter.bots ? requests : human} AND timestamp >= ${sqlTime(window.start)} AND timestamp < ${sqlTime(window.end)} GROUP BY country`,
          ),
          (rows) =>
            rows &&
            rows
              .map((row) => ({ country: String(row.country ?? ''), visits: number(row.visits) }))
              .filter((row) => row.country !== ''),
        ),
        (rows) => rows !== null,
      ),
    outcomes: (org, link, window) =>
      cachedJson(
        JSON.stringify([
          'outcomes',
          org,
          link,
          startOfMinute(window.end).getTime(),
          startOfMinute(window.start).getTime(),
        ]),
        60,
        Effect.map(
          runAnalyticsSql(
            env,
            `SELECT ${analyticsColumns.outcome} AS outcome, SUM(_sample_interval) AS visits FROM {table} WHERE index1 = ${sqlString(org)} AND ${linkId} = ${sqlString(link)} AND (${human} OR ${analyticsColumns.outcome} IN ('preview', 'password', 'expired')) AND timestamp >= ${sqlTime(window.start)} AND timestamp < ${sqlTime(window.end)} GROUP BY outcome`,
          ),
          (rows) =>
            rows && rows.map((row) => ({ outcome: String(row.outcome ?? ''), visits: number(row.visits) })),
        ),
        (rows) => rows !== null,
      ),
    // One query per organization and time zone serves every list, link and home page for a minute.
    daily: (org, timeZone) => {
      const zone = { in: tz(timeZone) }
      return Effect.andThen(
        requireTimeZone(timeZone),
        cachedJson(
          JSON.stringify(['link-daily', org, timeZone, Math.floor(Date.now() / 60_000)]),
          60,
          Effect.map(
            runAnalyticsSql(
              env,
              `SELECT ${linkId} AS link, formatDateTime(timestamp, '%Y-%m-%d', ${sqlString(timeZone)}) AS day, SUM(_sample_interval) AS visits FROM {table} WHERE index1 = ${sqlString(org)} AND timestamp >= ${sqlTime(startOfDay(subDays(Date.now(), 29, zone), zone).getTime())} AND ${human} GROUP BY link, day`,
            ),
            (rows) => {
              if (!rows) return null
              const days = Array.from({ length: 30 }, (_, index) =>
                format(subDays(Date.now(), 29 - index, zone), 'yyyy-MM-dd', zone),
              )
              const series: Record<string, number[]> = {}
              for (const row of rows) {
                const index = days.indexOf(String(row.day))
                if (index === -1) continue
                const link = String(row.link)
                series[link] ??= days.map(() => 0)
                series[link][index] += number(row.visits)
              }
              return series
            },
          ),
          (series) => series !== null,
        ),
      )
    },
  })

const unavailable: AnalyticsResult = {
  available: false,
  sampled: false,
  bucket: 'day',
  current: { visits: 0, visitors: 0 },
  previous: { visits: 0, visitors: 0 },
  excluded: 0,
  series: [],
  previousSeries: null,
  breakdowns: {
    linkId: [],
    referrer: [],
    country: [],
    device: [],
    browser: [],
    os: [],
    utmSource: [],
    utmMedium: [],
    utmCampaign: [],
    utmTerm: [],
    utmContent: [],
  },
}
