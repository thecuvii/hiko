import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { linkAliasesQueryOptions } from './link-aliases.query'

// Earlier addresses that still redirect to the link; refreshed after every link change.
export function useLinkAliases(id: string) {
  const query = useQuery(linkAliasesQueryOptions(useOrganizationId(), id))
  return {
    items: query.data?.items,
    error: query.error,
    isFetching: query.isFetching,
    refetch: query.refetch,
  }
}
