import { liveAnalyticsPeriods } from './live-analytics-period'

export function readLiveAnalyticsPeriod(organizationId: string) {
  try {
    const minutes = Number(localStorage.getItem(`hiko:live-period:${organizationId}`))
    return liveAnalyticsPeriods.find((period) => period.minutes === minutes)?.minutes
  } catch {
    return undefined
  }
}
