import type { LinkFilter } from './link.schema'

// Which narrowing filters are set; search counts toward "filtered" but has its own field.
export const activeLinkFilters = (filter: LinkFilter) => ({
  domain: Boolean(filter.domainId),
  status: (filter.status ?? 'all') !== 'all',
  tags: Boolean(filter.tags?.length),
  creator: Boolean(filter.creator),
})
