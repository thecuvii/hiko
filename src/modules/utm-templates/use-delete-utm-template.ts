import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { deleteUtmTemplate } from './delete-utm-template'

export function useDeleteUtmTemplate(id: string) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: () => deleteUtmTemplate(organizationId, id),
    meta: { organizationId, invalidates: [], silent: true },
  })
}
