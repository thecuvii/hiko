import type { LiveAnalyticsMinutes } from './live-analytics-period'

export function rememberLiveAnalyticsPeriod(organizationId: string, minutes: LiveAnalyticsMinutes) {
  try {
    localStorage.setItem(`hiko:live-period:${organizationId}`, String(minutes))
  } catch {
    // A blocked or full browser store must not prevent choosing a time range.
  }
}
