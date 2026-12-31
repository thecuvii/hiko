import { useMutation, useQueryClient } from '@tanstack/react-query'
import { unwrapAuth } from '@/modules/api/unwrap-auth'
import { authClient } from '@/modules/auth/auth-client'
import { useSessionUser } from '@/modules/auth/use-session-user'
import { receivedInvitationKeys } from './received-invitations.query'

export function useDeclineInvitation(id: string) {
  const userId = useSessionUser()?.id ?? ''
  const client = useQueryClient()
  return useMutation({
    mutationKey: receivedInvitationKeys.answer(userId),
    mutationFn: () =>
      unwrapAuth(
        authClient.organization.rejectInvitation({ invitationId: id }),
        'Could not decline the invitation.',
      ),
    onSettled: () => void client.invalidateQueries({ queryKey: receivedInvitationKeys.all(userId) }),
    meta: { silent: true },
  })
}
