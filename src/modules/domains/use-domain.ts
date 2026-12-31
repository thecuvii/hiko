import { useCollectionItem } from '@/modules/sync/use-collection-item'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'

export function useDomain(id: string) {
  return useCollectionItem(useOrganizationStore().domains, id)
}
