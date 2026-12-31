import { useLinkStats } from './use-link-stats'

// Visits in the last 30 days; undefined when analytics are unavailable.
export function useLinkClicks(id: string) {
  return useLinkStats(id)?.clicks
}
