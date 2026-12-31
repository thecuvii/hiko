import { useQuery } from '@tanstack/react-query'
import { useSessionUser } from '@/modules/auth/use-session-user'
import { receivedInvitationsQueryOptions } from './received-invitations.query'

export function useReceivedInvitation(id: string) {
  const userId = useSessionUser()?.id ?? ''
  return useQuery({
    ...receivedInvitationsQueryOptions(userId),
    enabled: Boolean(userId),
    select: (items) => items.find((item) => item.id === id),
  }).data
}
