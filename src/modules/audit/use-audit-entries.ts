import { useInfiniteQuery, type InfiniteData } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import type { AuditEntry } from './audit-entry'
import type { AuditFilter } from './audit-filter'
import { auditQueryOptions } from './audit.query'

const none: AuditEntry[] = []
const allEntries = (data: InfiniteData<{ items: AuditEntry[] }>) => data.pages.flatMap((page) => page.items)

// Newest entries first, one page at a time.
export function useAuditEntries(filter: AuditFilter) {
  const query = useInfiniteQuery({ ...auditQueryOptions(useOrganizationId(), filter), select: allEntries })
  return {
    entries: query.data ?? none,
    hasMore: query.hasNextPage,
    loadMore: () => void query.fetchNextPage(),
    isLoadingMore: query.isFetchingNextPage,
    isPending: query.isPending,
    isUpdating: query.isPlaceholderData,
    error: query.error,
  }
}
