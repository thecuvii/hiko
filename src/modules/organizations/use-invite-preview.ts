import { useQuery } from '@tanstack/react-query'
import { fetchInvitePreview, type Invite } from './fetch-invite-preview'

export function useInvitePreview(invite: Invite) {
  return useQuery({
    queryKey: ['invite-preview', invite],
    queryFn: () => fetchInvitePreview(invite),
    retry: false,
  })
}
