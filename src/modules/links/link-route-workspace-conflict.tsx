import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Popover } from '@/components/ui/popover'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { LinkRouteWorkspaceReviewPanel } from '@/modules/links/blocks/link-route-workspace-review-panel'
import { LinkConflictBar } from './link-conflict-bar'
import type { useLinkEditor } from './use-link-editor'
import { useRouteWorkspaceFocusReturn } from './use-route-workspace-focus-return'

export function LinkRouteWorkspaceConflict({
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
  const reviewTrigger = useRef<HTMLButtonElement>(null)
  const finalFocus = useRouteWorkspaceFocusReturn(reviewTrigger)
  return (
    <Popover defaultOpen>
      <PopoverTrigger render={<Button ref={reviewTrigger} size="sm" />}>Review conflict</PopoverTrigger>
      <LinkRouteWorkspaceReviewPanel align="end" aria-label="Resolve edit conflict" finalFocus={finalFocus}>
        <LinkConflictBar
          id={id}
          editor={editor}
          uploading={uploading}
          onDiscard={onDiscard}
          presentation="workspace"
        />
      </LinkRouteWorkspaceReviewPanel>
    </Popover>
  )
}
