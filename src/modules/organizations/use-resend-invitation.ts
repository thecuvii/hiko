import { useMutation } from '@tanstack/react-query'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from '@/modules/auth/auth-client'
import { organizationStore } from '@/modules/sync/organization-store'
import { invitableRoles } from './permissions'
import { useOrganizationId } from './use-organization-id'

// Sends the email again and extends the invitation.
export function useResendInvitation(id: string) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: async () => {
      const invitation = organizationStore(organizationId).invitations.get(id)
      const role = invitableRoles.find((item) => item === invitation?.role)
      if (!invitation || !role) throw new Error('This invitation is no longer pending.')
      await unwrapAuth(
        authClient.organization.inviteMember({ organizationId, email: invitation.email, role, resend: true }),
        'Could not resend the invitation.',
      )
    },
    meta: { organizationId, invalidates: [], success: 'Invitation sent again.' },
  })
}
