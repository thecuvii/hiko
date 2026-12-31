import type { LinkFilter } from './link.schema'
import type { LinkSort, LinkStatus } from './link-status.constants'

// Request query form of a link filter; tags travel comma-separated.
export const linkFilterQuery = (query: {
  search?: string
  domainId?: string
  tags?: string
  creator?: string
  status?: LinkStatus
  sort?: LinkSort
  page?: number
  pageSize?: number
}): LinkFilter => ({ ...query, tags: query.tags?.split(',').filter(Boolean) })
