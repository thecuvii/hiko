import { clearedNode } from './cleared-node'
import { linkDraftHistory } from './link-draft-history'
import type { LinkDraftHistory } from './link-draft-history'
import type { LinkNode } from './link-node'

// Removing a rule clears its value and pending marker in one history transition.
export function removeLinkDraftRule<Current extends LinkDraftHistory>(
  current: Current,
  node: LinkNode,
  rule?: string,
): Current {
  const draft =
    node === 'geo' && rule
      ? { ...current.draft, geo: current.draft.geo.filter((row) => row.id !== rule) }
      : { ...current.draft, ...clearedNode(node, current.draft) }
  return linkDraftHistory(current, {
    draft,
    added: current.added.filter((item) => item !== node),
  })
}
