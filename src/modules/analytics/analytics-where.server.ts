import { analyticsDimensionExpression } from './analytics-dimension-expression.server'
import { getUnixTime } from 'date-fns'
import type { AnalyticsFilter } from './analytics.schema'
import { analyticsDimensions } from './analytics-dimensions'

// Strip control bytes from the SQL literal before sending it to Analytics Engine.
export const sqlString = (value: string) =>
  `'${value
    .replaceAll('\\', '\\\\')
    .replaceAll("'", "''")
    // oxlint-disable-next-line no-control-regex
    .replace(/[\x00-\x1f\x7f]/g, '')}'`
export const sqlTime = (time: number) => `toDateTime(${getUnixTime(time)})`

// Organization scope plus every chosen filter; time bounds are added per query.
export const analyticsWhere = (org: string, filter: AnalyticsFilter) =>
  [
    `index1 = ${sqlString(org)}`,
    ...(['domainId', ...analyticsDimensions] as const).map((key) => {
      const value = filter[key]
      return value === undefined ? '' : `${analyticsDimensionExpression(key)} = ${sqlString(value)}`
    }),
  ]
    .filter(Boolean)
    .join(' AND ')
