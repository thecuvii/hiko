import { Effect } from 'effect'
import { startOfMinute } from 'date-fns'
import { analyticsColumns } from './analytics-columns'
import type { AnalyticsFilter } from './analytics.schema'
import type { FlowRow } from './analytics.service.server'
import { analyticsWhere, sqlString, sqlTime } from './analytics-where.server'
import { cachedJson } from './cached-json.server'
import { runAnalyticsSql } from './run-analytics-sql.server'
import { trafficClass } from './traffic-class'

// Find each stage's top five, then fold the complete window in SQL: at most 6 × 6 × 6 rows.
export const analyticsFlow = (
  env: Cloudflare.Env,
  org: string,
  filter: AnalyticsFilter,
  window: { start: number; end: number },
  third: 'route' | 'country' | null,
) =>
  cachedJson(
    JSON.stringify([
      'flow-folded',
      org,
      filter,
      third,
      startOfMinute(window.end).getTime(),
      startOfMinute(window.start).getTime(),
    ]),
    60,
    Effect.gen(function* () {
      const where = `${analyticsWhere(org, filter)} AND ${trafficClass} ${filter.bots ? "!= 'gate'" : "= 'human'"} AND timestamp >= ${sqlTime(window.start)} AND timestamp < ${sqlTime(window.end)}`
      const columns = [
        analyticsColumns.referrer,
        analyticsColumns.linkId,
        ...(third ? [third === 'route' ? analyticsColumns.outcome : analyticsColumns.country] : []),
      ]
      const ranked = yield* Effect.all(
        columns.map((column) =>
          runAnalyticsSql(
            env,
            `SELECT ${column} AS value, SUM(_sample_interval) AS visits FROM {table} WHERE ${where} GROUP BY value ORDER BY visits DESC, value ASC LIMIT 5`,
          ),
        ),
        { concurrency: 3 },
      )
      if (ranked.some((rows) => rows === null)) return null
      const values = ranked.map((rows) => (rows ?? []).map((row) => String(row.value ?? '')))
      // Numeric slots cannot collide with a referring hostname, link ID or country value.
      const slot = (column: string, stage: number) =>
        values[stage].reduceRight(
          (rest, value, index) => `if(${column} = ${sqlString(value)}, ${index}, ${rest})`,
          '5',
        )
      const rows = yield* runAnalyticsSql(
        env,
        `SELECT ${slot(columns[0], 0)} AS source, ${slot(columns[1], 1)} AS link, ${third ? slot(columns[2], 2) : '0'} AS third, SUM(_sample_interval) AS visits FROM {table} WHERE ${where} GROUP BY source, link, third ORDER BY source, link, third LIMIT ${third ? 216 : 36}`,
      )
      if (!rows) return null
      return rows.map((row): FlowRow => ({
        source: values[0][Number(row.source)] ?? null,
        linkId: values[1][Number(row.link)] ?? null,
        third: third ? (values[2][Number(row.third)] ?? null) : '',
        visits: Number(row.visits),
      }))
    }),
    (rows) => rows !== null,
  )
