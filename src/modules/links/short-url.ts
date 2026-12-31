import type { LinkRecord } from './link.schema'
import { shortLabel } from './short-label'

export const shortUrl = (link: Pick<LinkRecord, 'hostname' | 'basePath' | 'slug'>) =>
  `${link.hostname.endsWith('.localhost') ? 'http' : 'https'}://${shortLabel(link)}`
