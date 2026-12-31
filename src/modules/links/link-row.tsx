import { memo } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { TableRow } from '@/components/ui/table-row'
import { organizations } from '@/modules/organizations/organizations'
import { LinksTableActions } from './blocks/links-table-actions'
import { LinksTableCell } from './blocks/links-table-cell'
import { LinkClicks } from './link-clicks'
import { LinkHealth } from './link-health'
import { LinkMenu } from './link-menu'
import { LinkRuleCount } from './link-rule-count'
import { LinkSummary } from './link-summary'
import { LinkTagSummary } from './link-tag-summary'
import { LinkTrend } from './link-trend'
import { links } from './links'

// Memoized so toggling one row's checkbox re-renders only that row.
export const LinkRow = memo(function LinkRow({
  id,
  selected,
  onToggle,
}: {
  id: string
  selected: boolean
  // Shift extends the selection from the last toggled row.
  onToggle: (id: string, checked: boolean, shift: boolean) => void
}) {
  const canEdit = organizations.useCan('links:write')
  const link = links.useOne(id)
  const address = links.useAddress(id)
  if (!link || !address) return null
  return (
    <TableRow selected={selected}>
      {canEdit && (
        <LinksTableCell variant="check">
          <Checkbox
            aria-label={`Select ${address.label}`}
            checked={selected}
            onCheckedChange={(checked, details) =>
              onToggle(id, checked, details.event instanceof MouseEvent && details.event.shiftKey)
            }
          />
        </LinksTableCell>
      )}
      <LinksTableCell variant="link">
        <LinkSummary id={id} />
      </LinksTableCell>
      <LinksTableCell>
        <LinkTagSummary tags={link.tags} />
      </LinksTableCell>
      <LinksTableCell variant="rules">
        <LinkRuleCount id={id} />
      </LinksTableCell>
      <LinksTableCell variant="health">
        <LinkHealth id={id} />
      </LinksTableCell>
      <LinksTableCell variant="trend">
        <LinkTrend id={id} />
      </LinksTableCell>
      <LinksTableCell variant="number">
        <LinkClicks id={id} />
      </LinksTableCell>
      <LinksTableCell variant="actions">
        <LinksTableActions>
          <LinkMenu id={id} />
        </LinksTableActions>
      </LinksTableCell>
    </TableRow>
  )
})
