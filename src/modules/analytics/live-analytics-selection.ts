import type { LiveAnalyticsMinutes } from './live-analytics-period'

export type LiveAnalyticsSelection = {
  minutes: LiveAnalyticsMinutes
  domainId?: string
  linkId?: string
}
