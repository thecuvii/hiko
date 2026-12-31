import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import type { AuditFilter } from './audit-filter'
import { fetchAudit } from './fetch-audit'

export const auditKeys = { all: (organizationId: string) => ['org', organizationId, 'audit'] as const }
export const auditQueryOptions = (organizationId: string, filter: AuditFilter) =>
  infiniteQueryOptions({
    queryKey: [...auditKeys.all(organizationId), filter] as const,
    initialPageParam: '',
    queryFn: ({ pageParam, signal }) => fetchAudit(organizationId, filter, pageParam || undefined, signal),
    // Keep the current entries visible while another filter loads inside this organization.
    placeholderData: (previous, query) => (query?.queryKey[1] === organizationId ? previous : undefined),
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  })
export const auditActorsQueryOptions = (organizationId: string) =>
  queryOptions({
    queryKey: [...auditKeys.all(organizationId), 'actors'] as const,
    queryFn: ({ signal }) =>
      unwrap(api.organizations({ organizationId }).audit.actors.get({ fetch: { signal } })),
  })
export const linkChangesQueryOptions = (
  organizationId: string,
  window: { from: number; to: number },
  target?: string,
) =>
  queryOptions({
    queryKey: [...auditKeys.all(organizationId), 'changes', window, target ?? null] as const,
    queryFn: ({ signal }) =>
      unwrap(
        api
          .organizations({ organizationId })
          .audit.changes.get({ query: { ...window, target }, fetch: { signal } }),
      ),
    // Sliding windows retain markers only for the same organization and target.
    placeholderData: (previous, query) =>
      query?.queryKey[1] === organizationId && query.queryKey[5] === (target ?? null) ? previous : undefined,
  })
