import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { changeDomain } from './change-domain'

// A failed deletion can still leave the domain mid-removal, which the refetch shows.
export function useDeleteDomain(id: string) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: (withLinks: boolean) => changeDomain(organizationId, id, 'delete', { withLinks }),
    meta: { organizationId, invalidates: ['domains', 'links', 'analytics'], silent: true },
  })
}
