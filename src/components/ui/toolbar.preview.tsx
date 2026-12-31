import * as stylex from '@stylexjs/stylex'
import { useState } from 'react'
import { DownloadIcon } from '@/components/icons/download-icon'
import { FilterIcon } from '@/components/icons/filter-icon'
import { ImportIcon } from '@/components/icons/import-icon'
import { Button } from './button'
import { Input } from './input'
import { Select } from './select'
import { SelectContent } from './select-content'
import { SelectItem } from './select-item'
import { SelectTrigger } from './select-trigger'
import { SelectValue } from './select-value'
import { Toolbar } from './toolbar'
import { ToolbarButton } from './toolbar-button'
import { ToolbarGroup } from './toolbar-group'
import { ToolbarInput } from './toolbar-input'
import { ToolbarSeparator } from './toolbar-separator'

const sorts = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
]

// A page-width tool bar: Tab reaches it once, then the arrow keys move between its controls.
export default function ToolbarPreview() {
  const [sort, setSort] = useState('newest')
  return (
    <Toolbar aria-label="Links">
      <ToolbarInput
        render={<Input type="search" aria-label="Search" placeholder="Search" xstyle={styles.search} />}
      />
      <ToolbarSeparator />
      <ToolbarButton render={<Button />}>
        <FilterIcon />
        Filters
      </ToolbarButton>
      <Select
        items={sorts}
        value={sort}
        onValueChange={(next) => {
          if (next) setSort(next)
        }}
      >
        <ToolbarButton render={<SelectTrigger aria-label="Sort" xstyle={styles.sort} />}>
          <SelectValue />
        </ToolbarButton>
        <SelectContent>
          {sorts.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <ToolbarGroup align="end">
        <ToolbarButton render={<Button variant="ghost" />}>
          <DownloadIcon />
          Export
        </ToolbarButton>
        <ToolbarButton render={<Button variant="ghost" />}>
          <ImportIcon />
          Import
        </ToolbarButton>
      </ToolbarGroup>
    </Toolbar>
  )
}

const styles = stylex.create({
  search: { width: 280 },
  sort: { width: 140 },
})
