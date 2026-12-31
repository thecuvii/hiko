import { Checkbox } from '@/components/ui/checkbox'
import { TableBody } from '@/components/ui/table-body'
import { TableHeader } from '@/components/ui/table-header'
import { TableRow } from '@/components/ui/table-row'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { LinksTableCard } from './links-table-card'
import { LinksTableHead } from './links-table-head'
import { LinksTableSkeletonRow } from './links-table-skeleton-row'
import { LinksTableGrid } from './links-table-grid'

// The links table while its first page loads.
export default function LinksTableSkeletonRowPreview() {
  return (
    <LinksTableCard>
      <LinksTableGrid selectable>
        <TableHeader>
          <TableRow>
            <LinksTableHead variant="check">
              <Checkbox aria-label="Select all links on this page" disabled />
            </LinksTableHead>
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
          {[1, 2, 3, 4].map((row) => (
            <LinksTableSkeletonRow key={row} selectable />
          ))}
        </TableBody>
      </LinksTableGrid>
    </LinksTableCard>
  )
}
