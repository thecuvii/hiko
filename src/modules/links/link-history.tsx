import { AuditEntryList } from '@/modules/audit/audit-entry-list'

export function LinkHistory({ id }: { id: string }) {
  return (
    <AuditEntryList filter={{ category: 'link', target: id }} empty="Changes to this link show up here" />
  )
}
