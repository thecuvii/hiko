import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { linkFacetsQueryOptions } from './links.query'

const empty = { tags: [], creators: [] }

// Tags and creators in use, for filters and the tag picker.
export function useLinkFacets() {
  return useQuery(linkFacetsQueryOptions(useOrganizationId())).data ?? empty
}
