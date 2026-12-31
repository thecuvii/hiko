import { useOrganizationStore } from '@/modules/sync/use-organization-store'
import { useSyncedList } from '@/modules/sync/use-synced-list'
import type { Invitation } from './roster'

const createdAt = (invitation: Invitation) => new Date(invitation.createdAt).getTime()

// Oldest first.
export function useInvitations() {
  return useSyncedList(useOrganizationStore().invitations, 'roster', createdAt)
}
