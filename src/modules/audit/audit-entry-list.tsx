import { AuditIcon } from '@/components/icons/audit-icon'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { EmptyStateIcon } from '@/components/ui/empty-state-icon'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'
import { errorMessage } from '@/components/ui/error-message'
import { List } from '@/components/ui/list'
import { ListSkeleton } from '@/components/ui/list-skeleton'
import type { AuditFilter } from './audit-filter'
import { auditEntries } from './audit-entries'
import { AuditEntryRecord } from './audit-entry-record'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { AuditLog } from './blocks/audit-log'
import { AuditLogLoadMore } from './blocks/audit-log-load-more'

// Audit entries newest first, loaded a page at a time.
export function AuditEntryList({ filter, empty }: { filter: AuditFilter; empty: string }) {
  const organizationId = useOrganizationId()
  const { entries, hasMore, loadMore, isLoadingMore, isPending, isUpdating, error } =
    auditEntries.useAll(filter)
  if (error)
    return (
      <Alert>
        <AlertDescription>{errorMessage(error)}</AlertDescription>
      </Alert>
    )
  if (isPending) return <ListSkeleton label="Loading activity" media rows={6} />
  if (!entries.length)
    return (
      <Card>
        <EmptyState>
          <EmptyStateIcon>
            <AuditIcon />
          </EmptyStateIcon>
          <EmptyStateTitle>No activity</EmptyStateTitle>
          <EmptyStateDescription>{empty}</EmptyStateDescription>
        </EmptyState>
      </Card>
    )
  return (
    <AuditLog aria-busy={isUpdating}>
      <List aria-label="Activity">
        {entries.map((entry) => (
          <AuditEntryRecord
            key={entry.id}
            entry={entry}
            organizationId={organizationId}
            contextTargetId={filter.category === 'link' ? filter.target : undefined}
          />
        ))}
      </List>
      {hasMore && (
        <AuditLogLoadMore>
          <Button disabled={isLoadingMore} onClick={loadMore}>
            {isLoadingMore ? 'Loading…' : 'Load more'}
          </Button>
        </AuditLogLoadMore>
      )}
    </AuditLog>
  )
}
