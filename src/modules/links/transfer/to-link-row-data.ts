import type { LinkRecord } from '@/modules/links/link.schema'
import type { LinkRowData } from './link-row-data'

// A link in the transfer shape that exports write and imports read.
export const toLinkRowData = (link: LinkRecord): LinkRowData => ({
  hostname: link.hostname,
  basePath: link.basePath,
  slug: link.slug,
  destination: link.destination,
  workflow: link.workflow,
  passwordProtected: link.passwordProtected,
  ios: link.ios,
  android: link.android,
  geo: link.geo,
  preview: link.preview,
  title: link.title,
  note: link.note,
  tags: link.tags,
  expiresAt: link.expiresAt,
  archived: link.archivedAt !== null,
})
