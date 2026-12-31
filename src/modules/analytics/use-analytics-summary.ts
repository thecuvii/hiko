import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import type { AnalyticsSelection } from './analytics.schema'
import { useViewerTimeZone } from './use-viewer-time-zone'
import { analyticsQueryOptions } from './analytics.query'

// Aggregates belong to no single entity, so they stay in the query cache instead of the synced store.
export function useAnalyticsSummary(
  selection: AnalyticsSelection,
  options?: { enabled?: boolean; retryOnMount?: boolean },
) {
  const tz = useViewerTimeZone()
  const query = useQuery({
    ...analyticsQueryOptions(useOrganizationId(), { ...selection, tz }),
    ...options,
  })
  return {
    data: query.data,
    isPending: query.isPending,
    // The data shown belongs to the previous filter while the new one loads.
    isUpdating: query.isPlaceholderData,
    error: query.error,
    isFetching: query.isFetching,
    refetch: query.refetch,
  }
}
