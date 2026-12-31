import { useCallback } from 'react'
import { domains } from '@/modules/domains/domains'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { LinkRouteWorkspaceChanges } from './link-route-workspace-changes'
import { LinkRouteWorkspaceView } from './link-route-workspace-view'
import { LinkRouteWorkspaceConflict } from './link-route-workspace-conflict'
import type { LinkNode } from './link-node'
import type { RouteShares } from './route-shares'
import { useFocusReturn } from './use-focus-return'
import type { useLinkEditor } from './use-link-editor'
import type { useLinkNodePanels } from './use-link-node-panels'

// The saved link supplies authorized data and persistence to the shared editing workspace.
export function LinkRouteWorkspace({
  id,
  label,
  editor,
  panels,
  shares,
  uploading,
  onUploadingChange,
  onAddRule,
  onDiscard,
  onClose,
}: {
  id: string
  label: string
  editor: ReturnType<typeof useLinkEditor>
  panels: ReturnType<typeof useLinkNodePanels>
  shares?: RouteShares
  uploading: boolean
  onUploadingChange: (uploading: boolean) => void
  onAddRule: (node: LinkNode) => void
  onDiscard: () => void
  onClose: () => void
}) {
  const finalFocus = useFocusReturn()
  const organizationId = useOrganizationId()
  const siteIconSource = useCallback(
    (hostname: string) =>
      `/api/organizations/${encodeURIComponent(organizationId)}/favicons/${encodeURIComponent(hostname)}`,
    [organizationId],
  )
  const domainList = domains.useAll().items
  if (!editor.draft) return null
  const domain = domainList.find((item) => item.id === editor.draft?.domainId)
  const shortAddress = domain ? `${domain.address}/${editor.draft.slug.trim()}` : label
  let status = 'Saved'
  if (editor.saving) status = 'Saving…'
  else if (editor.conflict) status = 'Resolve conflict'
  else if (editor.dirty) status = 'Unsaved changes'
  return (
    <LinkRouteWorkspaceView
      label={label}
      status={status}
      finalFocus={finalFocus}
      closingBlocked={editor.saving || uploading}
      onClose={onClose}
      headerActions={
        editor.conflict ? (
          <LinkRouteWorkspaceConflict id={id} editor={editor} uploading={uploading} onDiscard={onDiscard} />
        ) : editor.dirty ? (
          <LinkRouteWorkspaceChanges id={id} editor={editor} uploading={uploading} onDiscard={onDiscard} />
        ) : undefined
      }
      canvas={{
        draft: editor.draft,
        shortAddress,
        siteIconSource,
        added: editor.added,
        onChange: editor.change,
        panels,
        edited: editor.changes.map((change) => change.key),
        shares,
        uploading,
        onUploadingChange,
        disabled: editor.saving,
        layoutKey: id,
        layoutRevision: editor.baseVersion,
        onAddRule,
        onRemoveRule: editor.removeRule,
        canUndo: editor.canUndo,
        canRedo: editor.canRedo,
        ruleHistory: editor.ruleHistory,
        onUndo: editor.undo,
        onRedo: editor.redo,
      }}
    />
  )
}
