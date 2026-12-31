import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import type { AuditFilter } from './audit-filter'

export const fetchAudit = (
  organizationId: string,
  filter: AuditFilter,
  cursor?: string,
  signal?: AbortSignal,
) =>
  unwrap(api.organizations({ organizationId }).audit.get({ query: { ...filter, cursor }, fetch: { signal } }))
