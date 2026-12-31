import { draftFromLink } from './draft-from-link'
import type { LinkRecord } from './link.schema'
import type { LinkDraft } from './link-draft'

// A new link from an existing one; its short code, password, expiry and archive state stay behind.
export const duplicateDraft = (link: LinkRecord): LinkDraft => ({
  ...draftFromLink(link),
  slug: '',
  expiresAt: null,
  passwordProtected: false,
})
