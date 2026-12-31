import { Button } from '@/components/ui/button'
import { RelativeTime } from '@/components/ui/relative-time'
import { Spinner } from '@/components/ui/spinner'
import { Text } from '@/components/ui/text'
import { auditEntries } from '@/modules/audit/audit-entries'
import { LinkChange } from './blocks/link-change'
import { LinkChanges } from './blocks/link-changes'
import { LinkConflict } from './blocks/link-conflict'
import { LinkConflictSide } from './blocks/link-conflict-side'
import type { DraftChange } from './draft-changes'
import { LinkSaveBar } from './blocks/link-save-bar'
import { LinkSaveBarFooter } from './blocks/link-save-bar-footer'
import { LinkSaveBarHeader } from './blocks/link-save-bar-header'
import { links } from './links'
import type { useLinkEditor } from './use-link-editor'
import { LinkRouteWorkspaceReviewList } from './blocks/link-route-workspace-review-list'

const diff = (changes: DraftChange[], compact: boolean) =>
  compact ? (
    <LinkRouteWorkspaceReviewList changes={changes} />
  ) : (
    <LinkChanges>
      {changes.map((change) => (
        <LinkChange key={change.key} field={change.field} before={change.before} after={change.after} />
      ))}
    </LinkChanges>
  )

// The conflict replaces the focused Save button, so focus moves to the conflict itself. Kept at module level
// so the ref has one identity and runs once per mount.
const focusOnMount = (element: HTMLElement | null) => element?.focus()

// A save that hit a newer version: what changed elsewhere since editing began beside what you changed.
// Applying yours re-saves only your fields onto their version.
export function LinkConflictBar({
  id,
  editor,
  onDiscard,
  uploading = false,
  presentation = 'page',
}: {
  id: string
  editor: ReturnType<typeof useLinkEditor>
  onDiscard: () => void
  uploading?: boolean
  presentation?: 'page' | 'inline' | 'workspace'
}) {
  const label = links.useAddress(id)?.label ?? 'This link'
  const conflict = editor.conflict
  // Audit time may trail the saved version by a moment.
  const { changes: history } = auditEntries.useLinkChanges(
    conflict ? { from: conflict.since + 1, to: conflict.latest.updatedAt + 60_000 } : null,
    id,
  )
  if (!conflict) return null
  const theirs = new Set(conflict.theirs.map((change) => change.key))
  const both = conflict.yours.filter((change) => theirs.has(change.key)).map((change) => change.field)
  return (
    <LinkSaveBar
      presentation={presentation === 'workspace' ? 'inline' : presentation}
      aria-label="Edit conflict"
      tabIndex={-1}
      ref={focusOnMount}
    >
      <LinkSaveBarHeader note={history.at(-1)?.label ?? <RelativeTime value={conflict.latest.updatedAt} />}>
        {label} changed while you were editing
      </LinkSaveBarHeader>
      <LinkConflict stacked={presentation === 'workspace'}>
        <LinkConflictSide title="Theirs">
          {conflict.theirs.length ? (
            diff(conflict.theirs, presentation === 'workspace')
          ) : (
            <Text size="sm">{conflict.loaded ? 'No field changed' : 'Loading the latest version…'}</Text>
          )}
        </LinkConflictSide>
        <LinkConflictSide title="Yours">
          {diff(conflict.yours, presentation === 'workspace')}
        </LinkConflictSide>
      </LinkConflict>
      <LinkSaveBarFooter
        note={
          both.length
            ? `Both sides changed ${both.join(', ')}; applying yours replaces theirs there`
            : 'No field changed on both sides'
        }
      >
        <Button disabled={editor.saving || uploading} onClick={onDiscard}>
          Discard mine
        </Button>
        <Button
          variant="primary"
          aria-busy={editor.saving || undefined}
          disabled={!conflict.loaded || editor.saving || uploading || editor.problem !== null}
          onClick={editor.applyMine}
        >
          {editor.saving && <Spinner />}
          Apply mine on top of theirs
        </Button>
      </LinkSaveBarFooter>
    </LinkSaveBar>
  )
}
