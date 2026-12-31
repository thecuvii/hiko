import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { removeLinkAlias } from './remove-link-alias'

// Stops an earlier address from redirecting to the link.
export function useRemoveLinkAlias(id: string) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: (address: { domainId: string; slug: string }) => removeLinkAlias(organizationId, id, address),
    meta: { organizationId, invalidates: ['links'], success: 'Earlier address removed.' },
  })
}
