import type { AnalyticsSelection } from '@/modules/analytics/analytics.schema'
import type { trafficRanges } from './traffic-ranges'

// What Traffic asks the summary for: its span in the span's own buckets, hours up to three days and days past
// them, and the span before bucket by bucket for the reading it is compared with.
export const trafficSelection = (range: (typeof trafficRanges)[number]['value']): AnalyticsSelection => ({
  range,
  previousSeries: true,
})
