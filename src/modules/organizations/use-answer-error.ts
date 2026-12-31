import { useMutationState } from '@tanstack/react-query'
import { useSessionUser } from '@/modules/auth/use-session-user'
import { receivedInvitationKeys } from './received-invitations.query'

// The outcome of the latest accepted or declined invitation.
export function useAnswerError() {
  const userId = useSessionUser()?.id ?? ''
  return (
    useMutationState({
      filters: { mutationKey: receivedInvitationKeys.answer(userId) },
      select: (mutation) => mutation.state.error,
    }).at(-1) ?? null
  )
}
