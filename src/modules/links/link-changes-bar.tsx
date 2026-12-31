import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { pluralize } from '@/components/ui/pluralize'
import { Spinner } from '@/components/ui/spinner'
import { LinkChange } from './blocks/link-change'
import { LinkChanges } from './blocks/link-changes'
import { LinkSaveBar } from './blocks/link-save-bar'
import { LinkSaveBarFooter } from './blocks/link-save-bar-footer'
import { LinkSaveBarHeader } from './blocks/link-save-bar-header'
import { CommandShortcut } from '@/components/ui/command-shortcut'
import { useShortcutLabel } from '@/components/ui/use-shortcut-label'
import { useLinkChangeImpacts } from './use-link-change-impacts'
import type { useLinkEditor } from './use-link-editor'

// Unsaved edits as a diff, with how much traffic they touch, before anything is saved: a change to one
// rule shows that rule's share of the last 7 days beside it, an expiry the clicks it starts or stops, and
// changes to every click the whole link's rate.
export function LinkChangesBar({
  id,
  editor,
  uploading,
  onDiscard,
}: {
  id: string
  editor: ReturnType<typeof useLinkEditor>
  uploading: boolean
  onDiscard: () => void
}) {
  const { impacts, estimated, note } = useLinkChangeImpacts(id, editor.changes, editor.problem)
  const save = useShortcutLabel('S')
  if (!editor.dirty) return null
  const count = editor.changes.length
  return (
    <LinkSaveBar aria-label="Unsaved changes">
      <LinkSaveBarHeader note={estimated ? 'Estimate from the last 7 days of clicks' : undefined}>
        {pluralize(count, 'unsaved change')}
      </LinkSaveBarHeader>
      <LinkChanges>
        {editor.changes.map((change, index) => (
          <LinkChange
            key={change.key}
            field={change.field}
            before={change.before}
            after={change.after}
            impact={impacts[index] ?? undefined}
          />
        ))}
      </LinkChanges>
      {editor.error && (
        <Alert>
          <AlertDescription>{errorMessage(editor.error)}</AlertDescription>
        </Alert>
      )}
      <LinkSaveBarFooter note={note}>
        <Button disabled={editor.saving || uploading} onClick={onDiscard}>
          Discard
        </Button>
        <Button
          variant="primary"
          aria-busy={editor.saving || undefined}
          disabled={editor.saving || uploading || editor.problem !== null}
          onClick={editor.save}
        >
          {editor.saving && <Spinner />}
          Save <CommandShortcut>{save}</CommandShortcut>
        </Button>
      </LinkSaveBarFooter>
    </LinkSaveBar>
  )
}
