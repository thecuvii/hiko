import type { LinkInput } from './link.schema'
import type { LinkDraft } from './link-draft'
import { resolveLinkWorkflow } from './resolve-link-workflow'

// What the API receives for a draft; without a new password the current one stays unless removal was asked for.
export const draftInput = (draft: LinkDraft): LinkInput => ({
  destination: draft.destination.trim(),
  workflow: resolveLinkWorkflow(
    {
      destination: draft.destination.trim(),
      ios: draft.ios.trim() || null,
      android: draft.android.trim() || null,
      geo: Object.fromEntries(draft.geo.map((rule) => [rule.country, rule.destination.trim()])),
      expiresAt: draft.expiresAt,
      passwordProtected: Boolean(draft.password) || (draft.passwordProtected && !draft.removePassword),
      preview: draft.preview !== null,
    },
    draft.workflow,
  ),
  domainId: draft.domainId,
  slug: draft.slug.trim(),
  title: draft.title,
  tags: draft.tags,
  note: draft.note,
  expiresAt: draft.expiresAt,
  ...(draft.password ? { password: draft.password } : draft.removePassword ? { password: null } : {}),
  ios: draft.ios.trim() || null,
  android: draft.android.trim() || null,
  geo: Object.fromEntries(draft.geo.map((rule) => [rule.country, rule.destination.trim()])),
  preview: draft.preview ? { ...draft.preview, image: draft.preview.image?.trim() || null } : null,
})
