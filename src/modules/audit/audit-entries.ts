import { useAuditActors } from './use-audit-actors'
import { useAuditEntries } from './use-audit-entries'
import { useLinkChanges } from './use-link-changes'

// The only way components read the audit log.
export const auditEntries = {
  useAll: useAuditEntries,
  useActors: useAuditActors,
  useLinkChanges,
}
