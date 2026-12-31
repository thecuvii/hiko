import { useQuery } from '@tanstack/react-query'
import { useSessionUser } from '@/modules/auth/use-session-user'
import type { ReceivedInvitation } from './received-invitation'
import { receivedInvitationsQueryOptions } from './received-invitations.query'

const none: string[] = []
const toIds = (items: ReceivedInvitation[]) => items.map((item) => item.id)

export function useReceivedInvitations() {
  const userId = useSessionUser()?.id ?? ''
  const query = useQuery({
    ...receivedInvitationsQueryOptions(userId),
    enabled: Boolean(userId),
    select: toIds,
  })
  return {
    ids: query.data ?? none,
    isPending: query.isPending,
    error: query.error,
    isFetching: query.isFetching,
    refetch: query.refetch,
  }
}
