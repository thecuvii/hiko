import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { createUtmTemplate } from './create-utm-template'

export function useCreateUtmTemplate() {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: (input: Parameters<typeof createUtmTemplate>[1]) => createUtmTemplate(organizationId, input),
    meta: { organizationId, invalidates: [], silent: true },
  })
}
