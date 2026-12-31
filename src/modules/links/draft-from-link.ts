import type { LinkRecord } from './link.schema'
import type { LinkDraft } from './link-draft'

// A stored link as a draft. Country rows are keyed by country, so drafts of one version line up.
export const draftFromLink = (link: LinkRecord): LinkDraft => ({
  destination: link.destination,
  workflow: structuredClone(link.workflow),
  domainId: link.domainId,
  slug: link.slug,
  title: link.title,
  tags: link.tags,
  note: link.note,
  expiresAt: link.expiresAt,
  passwordProtected: link.passwordProtected,
  password: '',
  removePassword: false,
  ios: link.ios ?? '',
  android: link.android ?? '',
  geo: Object.entries(link.geo).map(([country, destination]) => ({ id: country, country, destination })),
  preview: link.preview,
})
