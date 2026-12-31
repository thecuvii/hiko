import { useOrganizationStore } from '@/modules/sync/use-organization-store'
import { useSyncedList } from '@/modules/sync/use-synced-list'
import type { InviteLink } from './roster'

const createdAt = (link: InviteLink) => link.createdAt

// Newest first.
export function useInviteLinks() {
  return useSyncedList(useOrganizationStore().inviteLinks, 'roster', createdAt, 'desc')
}
