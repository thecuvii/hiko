import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { useSessionUser } from '@/modules/auth/use-session-user'
import { acceptInvite } from './accept-invite'
import type { Invite } from './fetch-invite-preview'
import { receivedInvitationKeys } from './received-invitations.query'

// Accepts an invitation or invite link; the outcome is shown with other answers to invitations.
export function useJoinOrganization() {
  const client = useQueryClient()
  const router = useRouter()
  const userId = useSessionUser()?.id ?? ''
  return useMutation({
    mutationKey: receivedInvitationKeys.answer(userId),
    mutationFn: (invite: Invite) => acceptInvite(client, router, invite),
    meta: { silent: true },
  })
}
