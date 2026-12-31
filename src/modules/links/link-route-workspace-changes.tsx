import { LinkRouteWorkspaceChangesView } from './link-route-workspace-changes-view'
import { useLinkChangeImpacts } from './use-link-change-impacts'
import type { useLinkEditor } from './use-link-editor'

// The business wrapper supplies live estimates to the shared change review and save controls.
export function LinkRouteWorkspaceChanges({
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
  return (
    <LinkRouteWorkspaceChangesView
      changes={editor.changes}
      problem={editor.problem}
      error={editor.error}
      saving={editor.saving}
      uploading={uploading}
      onSave={editor.save}
      onDiscard={onDiscard}
      impacts={impacts}
      estimated={estimated}
      note={note}
    />
  )
}
