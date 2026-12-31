import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { updateUtmTemplate } from './update-utm-template'

export function useUpdateUtmTemplate(id: string) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: ({ version, input }: { version: number; input: Parameters<typeof updateUtmTemplate>[3] }) =>
      updateUtmTemplate(organizationId, id, version, input),
    meta: { organizationId, invalidates: [], silent: true },
  })
}
