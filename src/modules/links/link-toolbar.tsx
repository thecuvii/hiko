import { Toolbar } from '@/components/ui/toolbar'
import { ToolbarGroup } from '@/components/ui/toolbar-group'
import type { LinkFilter } from './link.schema'
import { LinkFilters } from './link-filters'
import { LinkSearch } from './link-search'
import { LinkSortSelect } from './link-sort-select'
import { ExportLinksButton } from './transfer/export-links-button'
import { ImportLinksButton } from './transfer/import-links-button'

// Search, then filtering and sorting, with transfers pushed to the end.
export function LinkToolbar({
  filter,
  onChange,
}: {
  filter: LinkFilter
  onChange: (next: Partial<LinkFilter>) => Promise<void>
}) {
  return (
    <Toolbar aria-label="Links">
      <LinkSearch filter={filter} onChange={(search) => onChange({ search: search || undefined })} />
      <LinkFilters filter={filter} onChange={onChange} />
      <LinkSortSelect value={filter.sort ?? 'newest'} onChange={(sort) => onChange({ sort })} />
      <ToolbarGroup align="end">
        <ExportLinksButton filter={filter} />
        <ImportLinksButton />
      </ToolbarGroup>
    </Toolbar>
  )
}
