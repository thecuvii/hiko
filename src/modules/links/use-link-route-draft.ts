import { useState } from 'react'
import { addLinkDraftRule } from './add-link-draft-rule'
import type { LinkDraft } from './link-draft'
import { linkDraftHistory } from './link-draft-history'
import type { LinkDraftHistory } from './link-draft-history'
import type { LinkNode } from './link-node'
import { removeLinkDraftRule } from './remove-link-draft-rule'

// The composer's route draft uses the same guarded, password-safe history as an existing link.
export function useLinkRouteDraft(initial: LinkDraft) {
  const [boundary, setBoundary] = useState(0)
  const [history, setHistory] = useState<LinkDraftHistory>({
    scope: 'route',
    draft: initial,
    added: [],
    past: [],
    future: [],
    batch: null,
  })
  return {
    draft: history.draft,
    added: history.added,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    ruleHistory: {
      undoId: history.past.at(-1)?.operation ?? null,
      redoId: history.future[0]?.operation ?? null,
      boundary,
      interrupt: () => setHistory((current) => ({ ...current, future: [], batch: null })),
    },
    change: (edit: (draft: LinkDraft) => LinkDraft) =>
      setHistory((current) => linkDraftHistory(current, { draft: edit(current.draft) })),
    addRule: (node: LinkNode) => {
      if (node === 'geo' && history.draft.geo.length >= 50) return undefined
      const rowId = node === 'geo' ? crypto.randomUUID() : undefined
      setHistory((current) => addLinkDraftRule(current, node, rowId)?.history ?? current)
      return rowId ? `geo:${rowId}` : node
    },
    removeRule: (node: LinkNode, rule?: string) =>
      setHistory((current) => removeLinkDraftRule(current, node, rule)),
    undo: () => setHistory((current) => linkDraftHistory(current, 'undo')),
    redo: () => setHistory((current) => linkDraftHistory(current, 'redo')),
    reset: (draft: LinkDraft) => {
      setHistory({ scope: 'route', draft, added: [], past: [], future: [], batch: null })
      setBoundary((current) => current + 1)
    },
  }
}
