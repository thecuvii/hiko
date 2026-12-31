import { DownloadIcon } from '@/components/icons/download-icon'
import { FilterIcon } from '@/components/icons/filter-icon'
import { ImportIcon } from '@/components/icons/import-icon'
import { SearchIcon } from '@/components/icons/search-icon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { InputGroup } from '@/components/ui/input-group'
import { InputGroupAddon } from '@/components/ui/input-group-addon'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { Toolbar } from '@/components/ui/toolbar'
import { ToolbarButton } from '@/components/ui/toolbar-button'
import { ToolbarGroup } from '@/components/ui/toolbar-group'
import { ToolbarInput } from '@/components/ui/toolbar-input'
import { LinkToolbarSearch } from './link-toolbar-search'
import { LinkToolbarSortTrigger } from './link-toolbar-sort-trigger'
import { LinkToolbarTransferButton } from './link-toolbar-transfer-button'
import { LinkToolbarTransferLabel } from './link-toolbar-transfer-label'

const sorts = [
  { value: 'newest', label: 'Newest' },
  { value: 'clicks', label: 'Most clicks' },
  { value: 'change', label: 'Biggest change' },
  { value: 'name', label: 'Name' },
]

// The toolbar above the links table, with one filter set.
export default function LinkToolbarPreview() {
  return (
    <Toolbar aria-label="Links">
      <LinkToolbarSearch>
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <ToolbarInput
            render={
              <Input
                type="search"
                aria-label="Search links"
                placeholder="Search slug, title or destination"
              />
            }
          />
        </InputGroup>
      </LinkToolbarSearch>
      <ToolbarButton render={<Button />}>
        <FilterIcon />
        Filters
        <Badge tone="primary">1</Badge>
      </ToolbarButton>
      <Select items={sorts} defaultValue="newest">
        <ToolbarButton
          render={<LinkToolbarSortTrigger aria-label="Sort links" labels={sorts.map((sort) => sort.label)} />}
        >
          <SelectValue />
        </ToolbarButton>
        <SelectContent>
          {sorts.map((sort) => (
            <SelectItem key={sort.value} value={sort.value}>
              {sort.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <ToolbarGroup align="end">
        <ToolbarButton render={<LinkToolbarTransferButton />}>
          <DownloadIcon />
          <LinkToolbarTransferLabel>Export</LinkToolbarTransferLabel>
        </ToolbarButton>
        <ToolbarButton render={<LinkToolbarTransferButton />}>
          <ImportIcon />
          <LinkToolbarTransferLabel>Import</LinkToolbarTransferLabel>
        </ToolbarButton>
      </ToolbarGroup>
    </Toolbar>
  )
}
