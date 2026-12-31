import { useLinkStats } from './use-link-stats'

// Visits per day in the viewer's time zone over the last 30 days, oldest first; undefined when analytics are
// unavailable.
export function useLinkDailyClicks(id: string) {
  return useLinkStats(id)?.daily
}
