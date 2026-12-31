import { queryOptions } from '@tanstack/react-query'
import { isFuture } from 'date-fns'
import { fetchReceivedInvitations } from './fetch-received-invitations'

export const receivedInvitationKeys = {
  all: (userId: string) => ['session', 'received-invitations', userId] as const,
  answer: (userId: string) => ['session', 'received-invitations', userId, 'answer'] as const,
}
export const receivedInvitationsQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: receivedInvitationKeys.all(userId),
    // Keep the settled loader result while the account page mounts.
    retryOnMount: false,
    queryFn: async ({ signal }) =>
      (await fetchReceivedInvitations(signal)).filter((item) => isFuture(item.expiresAt)),
  })
