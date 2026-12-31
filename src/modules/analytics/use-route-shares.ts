import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { routeSharesQueryOptions } from './analytics.query'

// One link's clicks per route branch over the last 7 days; undefined while loading or without access.
export function useRouteShares(linkId: string, enabled = true) {
  return useQuery({ ...routeSharesQueryOptions(useOrganizationId(), linkId), enabled }).data
}
