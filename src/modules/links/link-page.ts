import type { LinkFilter } from './link.schema'
import { linkPageSizes } from './link-status.constants'

// The page a filter asks for, kept within the sizes and range the list serves.
export const linkPage = (filter: LinkFilter) => ({
  page: Math.max(1, Math.min(10_000, Math.floor(filter.page || 1))),
  pageSize: linkPageSizes.find((size) => size === filter.pageSize) ?? linkPageSizes[0],
})
