import { ChevronLeftIcon } from '@/components/icons/chevron-left-icon'
import { ChevronRightIcon } from '@/components/icons/chevron-right-icon'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { LinkPaginationControls } from './link-pagination-controls'
import { LinkPaginationSizeTrigger } from './link-pagination-size-trigger'
import { LinkPaginationSummary } from './link-pagination-summary'

const sizes = [25, 50, 100].map((size) => ({ value: size, label: `${size} per page` }))

// Paging under the links table, on the second page.
export default function LinkPaginationPreview() {
  return (
    <LinkPaginationControls>
      <Select items={sizes} defaultValue={25}>
        <LinkPaginationSizeTrigger aria-label="Links per page">
          <SelectValue />
        </LinkPaginationSizeTrigger>
        <SelectContent>
          {sizes.map((size) => (
            <SelectItem key={size.value} value={size.value}>
              {size.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <LinkPaginationSummary>26–50 of 137</LinkPaginationSummary>
      <Button size="icon-sm" aria-label="Previous page">
        <ChevronLeftIcon />
      </Button>
      <Button size="icon-sm" aria-label="Next page">
        <ChevronRightIcon />
      </Button>
    </LinkPaginationControls>
  )
}
