import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import type { AuditFilter } from './audit-filter'
import { AuditEntryList } from './audit-entry-list'
import { AuditFilters } from './audit-filters'

export function AuditPanel({
  filter,
  onChange,
}: {
  filter: AuditFilter
  onChange: (filter: AuditFilter) => void
}) {
  return (
    <>
      <PageHeader>
        <PageHeaderHeading>
          <PageHeaderTitle>Audit log</PageHeaderTitle>
        </PageHeaderHeading>
      </PageHeader>
      <AuditFilters filter={filter} onChange={onChange} />
      <AuditEntryList filter={filter} empty="Changes to links, domains, members and keys appear here." />
    </>
  )
}
