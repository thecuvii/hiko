import { countryCodes } from './country-codes'
import { linkDraftHistory } from './link-draft-history'
import type { LinkDraftHistory } from './link-draft-history'
import type { LinkNode } from './link-node'

// Adds an incomplete rule as one guarded draft operation and returns the inspector it opens.
export function addLinkDraftRule<Current extends LinkDraftHistory>(
  current: Current | null,
  node: LinkNode,
  rowId?: string,
) {
  if (!current) return null
  if (node === 'geo') {
    const taken = new Set(current.draft.geo.map((rule) => rule.country))
    const country = current.draft.geo.length < 50 ? countryCodes.find((code) => !taken.has(code)) : undefined
    if (!country) return null
    const row = { id: rowId ?? crypto.randomUUID(), country, destination: '' }
    return {
      history: linkDraftHistory(current, { draft: { ...current.draft, geo: [...current.draft.geo, row] } }),
      key: `geo:${row.id}`,
    }
  }
  return {
    history: current.added.includes(node)
      ? current
      : linkDraftHistory(current, {
          draft: current.draft,
          added: [...current.added, node],
        }),
    key: node,
  }
}
