import type { LinkFilter } from '@/modules/links/link.schema'

// The Links page's default view, newest first, so Home and that page share one cached page of links.
export const recentLinksFilter: LinkFilter = {
  tags: [],
  status: 'all',
  sort: 'newest',
  page: 1,
  pageSize: 25,
}
