import { useOrganizationStore } from '@/modules/sync/use-organization-store'
import { useSyncedList } from '@/modules/sync/use-synced-list'
import type { ApiKey } from '@/modules/sync/create-organization-store'

const createdAt = (key: ApiKey) => key.createdAt

// Newest first.
export function useApiKeys() {
  return useSyncedList(useOrganizationStore().apiKeys, 'apiKeys', createdAt, 'desc')
}
