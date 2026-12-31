import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { ToolbarButton } from '@/components/ui/toolbar-button'
import { LinkToolbarSortTrigger } from './blocks/link-toolbar-sort-trigger'
import type { LinkSort } from './link-status.constants'

const sorts: Array<{ value: LinkSort; label: string }> = [
  { value: 'newest', label: 'Newest' },
  { value: 'clicks', label: 'Most clicks' },
  { value: 'change', label: 'Biggest change' },
  { value: 'name', label: 'Name' },
]

export function LinkSortSelect({ value, onChange }: { value: LinkSort; onChange: (sort: LinkSort) => void }) {
  return (
    <Select
      items={sorts}
      value={value}
      onValueChange={(next) => {
        const sort = sorts.find((item) => item.value === next)
        if (sort) onChange(sort.value)
      }}
    >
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
  )
}
