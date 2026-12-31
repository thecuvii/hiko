import { useCollectionItem } from '@/modules/sync/use-collection-item'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'

export function useUtmTemplate(id: string) {
  return useCollectionItem(useOrganizationStore().utmTemplates, id)
}
