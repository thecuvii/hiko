import type { LinkDraft } from './link-draft'

export function routeCanvasConfig(draft: LinkDraft) {
  return {
    destination: draft.destination,
    ios: draft.ios.trim() || null,
    android: draft.android.trim() || null,
    geo: Object.fromEntries(draft.geo.map((rule) => [rule.country, rule.destination.trim()])),
    expiresAt: draft.expiresAt,
    passwordProtected: Boolean(draft.password) || (draft.passwordProtected && !draft.removePassword),
    preview: draft.preview !== null,
  }
}
