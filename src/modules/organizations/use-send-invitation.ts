import { useMutation } from '@tanstack/react-query'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from '@/modules/auth/auth-client'
import type { invitableRoles } from './permissions'
import { useOrganizationId } from './use-organization-id'

export function useSendInvitation() {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: ({ email, role }: { email: string; role: (typeof invitableRoles)[number] }) =>
      unwrapAuth(
        authClient.organization.inviteMember({ organizationId, email, role }),
        'Could not send the invitation.',
      ),
    meta: { organizationId, invalidates: [], silent: true },
  })
}
