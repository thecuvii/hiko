import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { revokeKey } from './revoke-key'

export function useRevokeApiKey(id: string) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: () => revokeKey(organizationId, id),
    meta: { organizationId, invalidates: [], success: 'API key revoked.', silent: true },
  })
}
