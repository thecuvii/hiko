import type { AuditCategory } from './audit-categories'

export type AuditFilter = { category?: AuditCategory; actor?: string; target?: string }
