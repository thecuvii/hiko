import { utmDimensions } from './utm-dimensions'

// Breakdown dimensions double as the filter keys that drill into them.
export const analyticsDimensions = [
  'linkId',
  'referrer',
  'country',
  'device',
  'browser',
  'os',
  ...utmDimensions,
] as const
export type AnalyticsDimension = (typeof analyticsDimensions)[number]
