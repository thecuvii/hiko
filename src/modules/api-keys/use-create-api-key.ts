import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { createKey } from './create-key'

// Resolves to the key's secret, which is shown once.
export function useCreateApiKey() {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: async (input: Parameters<typeof createKey>[1]) =>
      (await createKey(organizationId, input)).token,
    meta: { organizationId, invalidates: [], silent: true },
  })
}
