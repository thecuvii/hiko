import { auditCategories } from './audit-categories'
import type { AuditFilter } from './audit-filter'

// Reads the audit log filter from URL search parameters, dropping anything malformed.
export const auditSearch = (search: Record<string, unknown>): Omit<AuditFilter, 'target'> => ({
  category: auditCategories.find((category) => category === search.category),
  actor:
    typeof search.actor === 'string' && search.actor.length > 0 && search.actor.length <= 200
      ? search.actor
      : undefined,
})
