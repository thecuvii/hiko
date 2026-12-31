import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { addDomain } from './add-domain'

// Resolves to the new domain's id.
export function useConnectDomain() {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: (input: Parameters<typeof addDomain>[1]) => addDomain(organizationId, input),
    meta: { organizationId, invalidates: ['domains', 'analytics'], silent: true },
  })
}
