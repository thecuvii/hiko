import type { Ref } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { TableBody } from '@/components/ui/table-body'
import { TableHeader } from '@/components/ui/table-header'
import { TableRow } from '@/components/ui/table-row'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { organizations } from '@/modules/organizations/organizations'
import { LinksTableHead } from '@/modules/links/blocks/links-table-head'
import { LinksTableSkeletonRow } from '@/modules/links/blocks/links-table-skeleton-row'
import { LinkRow } from './link-row'
import { LinksTableGrid } from '@/modules/links/blocks/links-table-grid'

// Rows drawn while the first page loads.
const placeholders = Array.from({ length: 8 }, (_, index) => index)

export function LinksTable({
  ids,
  loading,
  selectAllRef,
  selected,
  onSelectAll,
  onToggle,
}: {
  ids: string[]
  loading: boolean
  // Where focus goes once the selection is cleared and the bulk bar leaves.
  selectAllRef?: Ref<HTMLButtonElement>
  selected: string[]
  onSelectAll: (checked: boolean) => void
  // Shift extends the selection from the last toggled row.
  onToggle: (id: string, checked: boolean, shift: boolean) => void
}) {
  const canEdit = organizations.useCan('links:write')
  const all = ids.length > 0 && selected.length === ids.length
  const chosen = new Set(selected)
  return (
    <LinksTableGrid selectable={canEdit}>
      <TableHeader>
        <TableRow>
          {canEdit && (
            <LinksTableHead variant="check">
              <Checkbox
                ref={selectAllRef}
                aria-label="Select all links on this page"
                checked={all}
                disabled={loading}
                indeterminate={selected.length > 0 && !all}
                onCheckedChange={(checked) => onSelectAll(checked && !all)}
              />
            </LinksTableHead>
          )}
          <LinksTableHead>Link</LinksTableHead>
          <LinksTableHead>Tags</LinksTableHead>
          <LinksTableHead>Rules</LinksTableHead>
          <LinksTableHead>Health</LinksTableHead>
          <LinksTableHead variant="trend">
            <VisuallyHidden>Daily clicks</VisuallyHidden>
          </LinksTableHead>
          <LinksTableHead variant="number">Last 30 days</LinksTableHead>
          <LinksTableHead>
            <VisuallyHidden>Actions</VisuallyHidden>
          </LinksTableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading
          ? placeholders.map((index) => <LinksTableSkeletonRow key={index} selectable={canEdit} />)
          : ids.map((id) => <LinkRow key={id} id={id} selected={chosen.has(id)} onToggle={onToggle} />)}
      </TableBody>
    </LinksTableGrid>
  )
}
