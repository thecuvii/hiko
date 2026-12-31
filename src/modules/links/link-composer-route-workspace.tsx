import { useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { draftProblem } from './draft-problem'
import type { LinkNode } from './link-node'
import { LinkRouteWorkspaceView } from './link-route-workspace-view'
import { useFocusReturn } from './use-focus-return'
import type { useLinkNodePanels } from './use-link-node-panels'
import type { useLinkRouteDraft } from './use-link-route-draft'

// Done returns to the still-mounted composer. Creating the link is the only persistence boundary.
export function LinkComposerRouteWorkspace({
  label,
  shortAddress,
  layoutKey,
  editor,
  panels,
  uploading,
  onUploadingChange,
  onAddRule,
  onClose,
}: {
  label: string
  shortAddress?: string
  layoutKey: string
  editor: ReturnType<typeof useLinkRouteDraft>
  panels: ReturnType<typeof useLinkNodePanels>
  uploading: boolean
  onUploadingChange: (uploading: boolean) => void
  onAddRule: (node: LinkNode) => void
  onClose: () => void
}) {
  const finalFocus = useFocusReturn()
  const organizationId = useOrganizationId()
  const siteIconSource = useCallback(
    (hostname: string) =>
      `/api/organizations/${encodeURIComponent(organizationId)}/favicons/${encodeURIComponent(hostname)}`,
    [organizationId],
  )
  const problem = draftProblem(editor.draft, editor.added)
  return (
    <LinkRouteWorkspaceView
      label={label}
      status="Draft"
      finalFocus={finalFocus}
      closingBlocked={uploading}
      onClose={onClose}
      headerActions={
        <Button
          disabled={uploading}
          title={
            problem
              ? `Complete ${problem} before creating the link.`
              : 'This route stays in your draft until you create the link.'
          }
          onClick={onClose}
        >
          Done
        </Button>
      }
      onKeyDown={(event) => {
        if (event.defaultPrevented || event.nativeEvent.isComposing || !(event.metaKey || event.ctrlKey))
          return
        const key = event.key.toLowerCase()
        if (key === 's' || key === 'enter') event.preventDefault()
      }}
      canvas={{
        draft: editor.draft,
        shortAddress,
        siteIconSource,
        added: editor.added,
        onChange: editor.change,
        panels,
        uploading,
        onUploadingChange,
        layoutKey,
        layoutRevision: 0,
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
