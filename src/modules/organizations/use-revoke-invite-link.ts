import { useMutation } from '@tanstack/react-query'
import { revokeInviteLink } from './revoke-invite-link'
import { useOrganizationId } from './use-organization-id'

export function useRevokeInviteLink(id: string) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: () => revokeInviteLink(organizationId, id),
    meta: { organizationId, invalidates: [] },
  })
}
