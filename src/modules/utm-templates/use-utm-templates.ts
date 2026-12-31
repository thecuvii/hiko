import { useOrganizationStore } from '@/modules/sync/use-organization-store'
import { useSyncedList } from '@/modules/sync/use-synced-list'
import type { UtmTemplate } from '@/modules/sync/create-organization-store'

const name = (template: UtmTemplate) => template.name

// Every template by name.
export function useUtmTemplates() {
  return useSyncedList(useOrganizationStore().utmTemplates, 'utmTemplates', name)
}
