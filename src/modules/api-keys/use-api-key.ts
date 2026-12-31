import { useCollectionItem } from '@/modules/sync/use-collection-item'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'

export function useApiKey(id: string) {
  return useCollectionItem(useOrganizationStore().apiKeys, id)
}
