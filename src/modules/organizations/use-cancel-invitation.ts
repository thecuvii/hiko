import { useMutation } from '@tanstack/react-query'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from '@/modules/auth/auth-client'
import { useOrganizationId } from './use-organization-id'

export function useCancelInvitation(id: string) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: () =>
      unwrapAuth(
        authClient.organization.cancelInvitation({ invitationId: id }),
        'Could not revoke the invitation.',
      ),
    meta: { organizationId, invalidates: [] },
  })
}
