import { useCollectionItems } from '@/modules/sync/use-collection-items'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'

// The known links among the given ids, in that order, such as the current selection.
export function useLinksById(ids: readonly string[]) {
  return useCollectionItems(useOrganizationStore().links, ids)
}
