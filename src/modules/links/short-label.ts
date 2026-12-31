import type { LinkRecord } from './link.schema'

export const shortLabel = (link: Pick<LinkRecord, 'hostname' | 'basePath' | 'slug'>) =>
  `${link.hostname}${link.basePath}/${link.slug}`
