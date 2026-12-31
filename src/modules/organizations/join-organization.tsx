import { Login } from '@/modules/auth/login'
import { session } from '@/modules/auth/session'
import type { Invite } from './fetch-invite-preview'
import { InvitePreview } from './invite-preview'
import { InviteUnavailable } from './invite-unavailable'

// Signs the visitor in if needed, then shows what they are joining before they answer.
export function JoinOrganization({ invite }: { invite: Invite | null }) {
  const user = session.useUser()
  if (!invite) return <InviteUnavailable message="This invite link is incomplete." />
  if (!user)
    return (
      <Login
        redirectTo={
          'token' in invite
            ? `/invite#token=${invite.token}`
            : `/invite?${new URLSearchParams({ invitation: invite.invitation })}`
        }
      />
    )
  return <InvitePreview invite={invite} />
}
