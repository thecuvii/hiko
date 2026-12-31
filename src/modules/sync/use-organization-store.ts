import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { organizationStore } from './organization-store'

export function useOrganizationStore() {
  return organizationStore(useOrganizationId())
}
