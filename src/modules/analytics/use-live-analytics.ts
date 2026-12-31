import { useSyncExternalStore } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { liveAnalyticsQueryOptions } from './live-analytics.query'
import type { LiveAnalyticsSelection } from './live-analytics-selection'

const subscribe = (notify: () => void) => {
  document.addEventListener('visibilitychange', notify)
  return () => document.removeEventListener('visibilitychange', notify)
}
const visible = () => document.visibilityState === 'visible'
const serverVisible = () => true

// Each scope owns its snapshot. Hidden tabs stop polling and refresh once they become visible again.
export function useLiveAnalytics(selection: LiveAnalyticsSelection, { paused }: { paused: boolean }) {
  const onScreen = useSyncExternalStore(subscribe, visible, serverVisible)
  return useQuery({
    ...liveAnalyticsQueryOptions(useOrganizationId(), selection),
    enabled: onScreen && !paused,
    refetchInterval: paused ? false : 30_000,
    refetchOnWindowFocus: !paused,
    refetchOnReconnect: !paused,
    refetchIntervalInBackground: false,
  })
}
