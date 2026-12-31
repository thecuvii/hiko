import { analyticsColumns } from './analytics-columns'
import type { AnalyticsDimension } from './analytics-dimensions'

// Empty appended blobs mean the event predates UTM collection, never that its URL had no UTM.
export function analyticsDimensionExpression(dimension: AnalyticsDimension | 'domainId') {
  const column = analyticsColumns[dimension]
  return dimension.startsWith('utm') ? `if(${column} = '', 'uncollected', ${column})` : column
}
