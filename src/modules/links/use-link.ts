import { useCollectionItem } from '@/modules/sync/use-collection-item'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'

export function useLink(id: string | undefined) {
  return useCollectionItem(useOrganizationStore().links, id)
}
