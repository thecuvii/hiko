import type { LinkFilter } from './link.schema'

// A link filter as request query parameters; tags travel comma-separated.
export const linkApiQuery = ({ tags, ...filter }: LinkFilter) => ({
  ...filter,
  tags: tags?.length ? tags.join(',') : undefined,
})
