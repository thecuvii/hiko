import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import type { AnalyticsSelection } from './analytics.schema'
import { flowQueryOptions } from './analytics.query'
import { useViewerTimeZone } from './use-viewer-time-zone'

// Visits from source to link, optionally on to routes or countries.
export function useFlow(selection: AnalyticsSelection, third?: 'route' | 'country') {
  const query = useQuery(
    flowQueryOptions(useOrganizationId(), { ...selection, tz: useViewerTimeZone() }, third),
  )
  return {
    data: query.data,
    isPending: query.isPending,
    isUpdating: query.isPlaceholderData,
    error: query.error,
  }
}
