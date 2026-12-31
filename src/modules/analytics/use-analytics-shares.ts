import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { analyticsSharesQueryOptions } from './analytics-shares.query'

export function useAnalyticsShares() {
  return useQuery(analyticsSharesQueryOptions(useOrganizationId()))
}
