import { ChevronLeftIcon } from '@/components/icons/chevron-left-icon'
import { ChevronRightIcon } from '@/components/icons/chevron-right-icon'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { Skeleton } from '@/components/ui/skeleton'
import { LinkPaginationControls } from '@/modules/links/blocks/link-pagination-controls'
import { LinkPaginationSizeTrigger } from '@/modules/links/blocks/link-pagination-size-trigger'
import { LinkPaginationSummary } from '@/modules/links/blocks/link-pagination-summary'
import { linkPageSizes } from './link-status.constants'

const sizes = linkPageSizes.map((size) => ({ value: size, label: `${size} per page` }))

export function LinkPagination({
  page,
  pageSize,
  total,
  pending = false,
  onChange,
}: {
  page: number
  pageSize: number
  total: number
  pending?: boolean
  onChange: (next: { page: number; pageSize?: number }) => void
}) {
  // Keep the controls mounted while the first total loads and on sparse or empty pages.
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const first = (page - 1) * pageSize + 1
  return (
    <LinkPaginationControls aria-busy={pending || undefined}>
      <Select
        items={sizes}
        value={pageSize}
        disabled={pending}
        onValueChange={(next) => {
          const size = sizes.find((item) => item.value === next)
          if (size) onChange({ page: 1, pageSize: size.value })
        }}
      >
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
      <LinkPaginationSummary>
        {pending ? (
          <Skeleton width={96} />
        ) : first <= total ? (
          `${first}–${Math.min(total, page * pageSize)} of ${total}`
        ) : (
          `${total} in total`
        )}
      </LinkPaginationSummary>
      <Button
        size="icon-sm"
        aria-label="Previous page"
        disabled={pending || page <= 1}
        onClick={() => onChange({ page: Math.min(page - 1, pages) })}
      >
        <ChevronLeftIcon />
      </Button>
      <Button
        size="icon-sm"
        aria-label="Next page"
        disabled={pending || page >= pages}
        onClick={() => onChange({ page: page + 1 })}
      >
        <ChevronRightIcon />
      </Button>
    </LinkPaginationControls>
  )
}
