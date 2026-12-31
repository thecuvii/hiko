import { useOrganizationStore } from '@/modules/sync/use-organization-store'
import { useSyncedList } from '@/modules/sync/use-synced-list'
import type { Member } from './roster'

const createdAt = (member: Member) => new Date(member.createdAt).getTime()

// Oldest first.
export function useMembers() {
  return useSyncedList(useOrganizationStore().members, 'roster', createdAt)
}
