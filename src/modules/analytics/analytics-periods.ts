import type { AnalyticsRange } from './analytics-ranges'

// Each range as a heading, as a span inside a sentence, and as the span before it.
export const analyticsPeriods: Record<AnalyticsRange, { heading: string; span: string; previous: string }> = {
  '24h': { heading: 'Last 24 hours', span: '24 hours', previous: 'the 24 hours before' },
  '3d': { heading: 'Last 3 days', span: '3 days', previous: 'the 3 days before' },
  '7d': { heading: 'Last 7 days', span: '7 days', previous: 'the 7 days before' },
  '30d': { heading: 'Last 30 days', span: '30 days', previous: 'the 30 days before' },
  '90d': { heading: 'Last 90 days', span: '90 days', previous: 'the 90 days before' },
  custom: { heading: 'Selected days', span: 'these days', previous: 'the period before' },
}
