import type { LinkDraft } from './link-draft'
import type { LinkNode } from './link-node'

const nodes = ['expiry', 'password', 'preview', 'ios', 'android'] as const

// Configured gates in evaluation order, then device and country rules. Added, unfinished rules remain
// visible for editing; preview settings stay visible while password protection makes them inactive.
export const routeRules = (draft: LinkDraft, added: readonly LinkNode[]) => {
  const set: Record<(typeof nodes)[number], boolean> = {
    expiry: draft.expiresAt !== null,
    password: Boolean(draft.password) || (draft.passwordProtected && !draft.removePassword),
    preview: draft.preview !== null,
    ios: Boolean(draft.ios.trim()),
    android: Boolean(draft.android.trim()),
  }
  const rules: LinkNode[] = nodes.filter((node) => set[node] || added.includes(node))
  if (draft.geo.length) rules.push('geo')
  return rules
}
