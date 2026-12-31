import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { slugCheckQueryOptions } from './slug-check.query'

// Whether a short code is free on a domain; checks wait for typing to pause.
export function useSlugCheck(domainId: string, slug: string, linkId?: string) {
  const organizationId = useOrganizationId()
  return useQuery({
    ...slugCheckQueryOptions(organizationId, domainId, slug, linkId, 300),
    enabled: Boolean(domainId && slug.trim()),
  }).data
}
