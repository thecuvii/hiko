import { useCollectionItem } from '@/modules/sync/use-collection-item'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'

export function useInvitation(id: string) {
  return useCollectionItem(useOrganizationStore().invitations, id)
}
