import { useRef, useState } from 'react'
import { errorMessage } from '@/components/ui/error-message'
import { notify } from '@/components/ui/notify'
import { pluralize } from '@/components/ui/pluralize'
import { ApiError } from '@/modules/api/api-error'
import { domains } from '@/modules/domains/domains'
import { draftChanges } from './draft-changes'
import { draftFromLink } from './draft-from-link'
import { draftInput } from './draft-input'
import { draftProblem } from './draft-problem'
import type { LinkRecord } from './link.schema'
import type { LinkDraft } from './link-draft'
import { linkDraftHistory } from './link-draft-history'
import type { LinkDraftHistory } from './link-draft-history'
import { addLinkDraftRule } from './add-link-draft-rule'
import { removeLinkDraftRule } from './remove-link-draft-rule'
import type { LinkNode } from './link-node'
import { mergeDraft } from './merge-draft'
import { shortLabel } from './short-label'
import { useLink } from './use-link'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'
import { useUpdateLink } from './use-update-link'

// Editing starts with the first change and remembers the version it started from, so a save never
// overwrites an edit made elsewhere; a conflict compares both sides against that version.
type Session = LinkDraftHistory & { base: LinkRecord; conflict: boolean }

const started = (base: LinkRecord): Session => ({
  scope: 'link',
  base,
  draft: draftFromLink(base),
  added: [],
  conflict: false,
  past: [],
  future: [],
  batch: null,
})
// Edits one link in place: the draft shown on its page, the changes to save and the conflict to resolve.
export function useLinkEditor(id: string) {
  const link = useLink(id)
  const update = useUpdateLink(id)
  // A conflict means a newer version exists; sync reads it in.
  const { sync: reload } = useOrganizationStore()
  const domainList = domains.useAll().items
  const [storedSession, setSession] = useState<Session | null>(null)
  const [historyBoundary, setHistoryBoundary] = useState(0)
  // Locks immediately, before the mutation's pending state reaches the next render.
  const pending = useRef(false)
  const domainLabel = (domainId: string) =>
    domainList.find((domain) => domain.id === domainId)?.address ?? 'another domain'
  // A clean, undone session follows a newer server version instead of retaining a stale redo branch.
  const active = (current: Session | null) => {
    if (!current || !link || current.base.version === link.version) return current
    return !draftChanges(draftFromLink(current.base), current.draft, domainLabel, current.added).length
      ? null
      : current
  }
  const session = active(storedSession)
  const draft = session?.draft ?? (link ? draftFromLink(link) : null)
  const added = session?.added ?? []
  const changes = session ? draftChanges(draftFromLink(session.base), session.draft, domainLabel, added) : []
  const problem = draft && changes.length ? draftProblem(draft, added) : null
  const edit = (apply: (current: Session) => Session) => {
    if (pending.current) return
    update.reset()
    setSession((current) => {
      const start = active(current) ?? (link ? started(link) : null)
      return start ? apply(start) : null
    })
  }

  const save = (current: Session) => {
    if (pending.current) return
    pending.current = true
    update.mutate(
      { input: draftInput(current.draft), version: current.base.version },
      {
        onSuccess: (saved) => {
          setSession(null)
          setHistoryBoundary((current) => current + 1)
          const before = draftFromLink(current.base)
          const saves = draftChanges(before, current.draft, domainLabel)
          // A password cannot be put back, since it is never read back.
          const undoable = saves.map((change) => change.key).filter((key) => key !== 'password')
          notify(
            `Saved ${pluralize(saves.length, 'change')} to ${shortLabel(saved)}`,
            'neutral',
            undoable.length
              ? {
                  label: 'Undo',
                  onClick: () => {
                    if (pending.current) return
                    pending.current = true
                    update.mutate(
                      {
                        input: draftInput(mergeDraft(draftFromLink(saved), before, undoable)),
                        version: saved.version,
                      },
                      {
                        onError: (error) => notify(errorMessage(error), 'error'),
                        onSettled: () => {
                          pending.current = false
                        },
                      },
                    )
                  },
                }
              : undefined,
          )
        },
        onError: (error) => {
          if (!(error instanceof ApiError && error.code === 'VERSION_CONFLICT')) return
          setSession({ ...current, conflict: true })
          void reload()
        },
        onSettled: () => {
          pending.current = false
        },
      },
    )
  }
  const conflict =
    session?.conflict && link
      ? {
          latest: link,
          // When the version this edit started from was saved.
          since: session.base.updatedAt,
          // False until the reload brings their version in.
          loaded: link.version !== session.base.version,
          theirs: draftChanges(draftFromLink(session.base), draftFromLink(link), domainLabel),
          yours: changes,
        }
      : null
  return {
    draft,
    baseVersion: session?.base.version ?? link?.version ?? 0,
    changes,
    dirty: changes.length > 0,
    problem,
    added,
    canUndo: Boolean(session?.past.length),
    canRedo: Boolean(session?.future.length),
    ruleHistory: {
      undoId: session?.past.at(-1)?.operation ?? null,
      redoId: session?.future[0]?.operation ?? null,
      boundary: historyBoundary,
      interrupt: () => {
        if (pending.current) return
        setSession((stored) => {
          const current = active(stored)
          return current ? { ...current, future: [], batch: null } : null
        })
      },
    },
    saving: update.isPending,
    // Conflicts have their own view; other rejections show beside the changes.
    error: conflict ? null : update.error,
    conflict,
    // History is session-only, bounded, and coalesces consecutive typing in the same field.
    change: (apply: (draft: LinkDraft) => LinkDraft) =>
      edit((current) => linkDraftHistory(current, { draft: apply(current.draft) })),
    addRule: (node: LinkNode) => {
      if (pending.current || !draft) return undefined
      if (node === 'geo' && draft.geo.length >= 50) return undefined
      const rowId = node === 'geo' ? crypto.randomUUID() : undefined
      edit((current) => addLinkDraftRule(current, node, rowId)?.history ?? current)
      return rowId ? `geo:${rowId}` : node
    },
    removeRule: (node: LinkNode, rule?: string) =>
      edit((current) => removeLinkDraftRule(current, node, rule)),
    undo: () => {
      if (pending.current) return
      update.reset()
      setSession((stored) => {
        const current = active(stored)
        return current ? linkDraftHistory(current, 'undo') : null
      })
    },
    redo: () => {
      if (pending.current) return
      update.reset()
      setSession((stored) => {
        const current = active(stored)
        return current ? linkDraftHistory(current, 'redo') : null
      })
    },
    save: () => {
      if (session && !session.conflict && changes.length && !problem) save(session)
    },
    discard: () => {
      if (pending.current) return false
      update.reset()
      setSession(null)
      setHistoryBoundary((current) => current + 1)
      return true
    },
    // Re-saves my changes onto the version that won the conflict.
    applyMine: () => {
      if (pending.current || !session || !link || problem) return
      const next: Session = {
        ...session,
        base: link,
        draft: mergeDraft(
          draftFromLink(link),
          session.draft,
          changes.map((change) => change.key),
        ),
        conflict: false,
        // Older snapshots must never replay fields from before this version was loaded.
        past: [],
        future: [],
        batch: null,
      }
      setSession(next)
      setHistoryBoundary((current) => current + 1)
      save(next)
    },
  }
}
