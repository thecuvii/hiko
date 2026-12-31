import { useOrganizationStore } from '@/modules/sync/use-organization-store'
import { useSyncedList } from '@/modules/sync/use-synced-list'
import type { DomainView } from './domain-view'

const createdAt = (domain: DomainView) => domain.createdAt

// Every connection, oldest first.
export function useDomains() {
  return useSyncedList(useOrganizationStore().domains, 'domains', createdAt)
}
