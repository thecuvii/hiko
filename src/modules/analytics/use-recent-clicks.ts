import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { recentClicksQueryOptions } from './analytics.query'

// The latest visits, for one link or the whole organization, refreshed every minute.
export function useRecentClicks(linkId?: string) {
  const query = useQuery(recentClicksQueryOptions(useOrganizationId(), linkId))
  return { data: query.data, isPending: query.isPending, error: query.error }
}
