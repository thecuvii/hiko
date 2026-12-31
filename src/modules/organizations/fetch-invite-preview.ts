import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from '@/modules/auth/auth-client'

export type Invite = { token: string } | { invitation: string }

// The organization, role and inviter behind an invite link or an email invitation.
export async function fetchInvitePreview(invite: Invite) {
  if ('token' in invite) return unwrap(api['invite-links'].preview.post({ token: invite.token }))
  const invitation = await unwrapAuth(
    authClient.organization.getInvitation({ query: { id: invite.invitation } }),
    'This invitation is invalid or was sent to another email.',
  )
  return {
    organizationName: invitation.organizationName,
    role: invitation.role,
    inviter: invitation.inviterEmail,
  }
}
