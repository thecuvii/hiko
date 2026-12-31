import { useCollectionItem } from '@/modules/sync/use-collection-item'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'

export function useMember(id: string) {
  return useCollectionItem(useOrganizationStore().members, id)
}
