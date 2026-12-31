import { useAnalyticsSummary } from './use-analytics-summary'
import { useChangeMarkers } from './use-change-markers'
import { useClickCountries } from './use-click-countries'
import { useCompare } from './use-compare'
import { useFlow } from './use-flow'
import { useRecentClicks } from './use-recent-clicks'
import { useRouteShares } from './use-route-shares'
import { useMovers } from './use-movers'
import { useLiveAnalytics } from './use-live-analytics'

// The only way components read analytics.
export const analytics = {
  useSummary: useAnalyticsSummary,
  useChangeMarkers,
  useRecentClicks,
  useRouteShares,
  useFlow,
  useCompare,
  useClickCountries,
  useMovers,
  useLive: useLiveAnalytics,
}
