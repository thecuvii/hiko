import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { rollKey } from './roll-key'

// Resolves to the new secret, which is shown once.
export function useRollApiKey(id: string) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: async () => (await rollKey(organizationId, id)).token,
    meta: { organizationId, invalidates: [], silent: true },
  })
}
