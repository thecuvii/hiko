import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { auditActorsQueryOptions } from './audit.query'

const none: never[] = []

// Everyone who appears in the audit log, for filtering.
export function useAuditActors() {
  return useQuery(auditActorsQueryOptions(useOrganizationId())).data ?? none
}
