import { useRef, useState } from 'react'
import { WarningIcon } from '@/components/icons/warning-icon'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { pluralize } from '@/components/ui/pluralize'
import { Popover } from '@/components/ui/popover'
import { PopoverTitle } from '@/components/ui/popover-title'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { Spinner } from '@/components/ui/spinner'
import { Text } from '@/components/ui/text'
import { useShortcutLabel } from '@/components/ui/use-shortcut-label'
import { LinkRouteWorkspaceActions } from '@/modules/links/blocks/link-route-workspace-actions'
import { LinkRouteWorkspaceActionGroup } from '@/modules/links/blocks/link-route-workspace-action-group'
import { LinkRouteWorkspaceReview } from '@/modules/links/blocks/link-route-workspace-review'
import { LinkRouteWorkspaceReviewList } from '@/modules/links/blocks/link-route-workspace-review-list'
import { LinkRouteWorkspaceReviewPanel } from '@/modules/links/blocks/link-route-workspace-review-panel'
import { CommandShortcut } from '@/components/ui/command-shortcut'
import type { DraftChange } from './draft-changes'
import { useRouteWorkspaceFocusReturn } from './use-route-workspace-focus-return'

// Change review floats below the header; save state and commands still belong to the caller.
export function LinkRouteWorkspaceChangesView({
  changes,
  problem,
  error,
  saving,
  uploading,
  onSave,
  onDiscard,
  impacts = [],
  estimated = false,
  note,
}: {
  changes: readonly DraftChange[]
  problem: string | null
  error?: unknown
  saving: boolean
  uploading: boolean
  onSave: () => void
  onDiscard: () => void
  impacts?: readonly (string | null | undefined)[]
  estimated?: boolean
  note: string
}) {
  const [reviewing, setReviewing] = useState(false)
  const reviewTrigger = useRef<HTMLButtonElement>(null)
  const finalFocus = useRouteWorkspaceFocusReturn(reviewTrigger)
  const save = useShortcutLabel('S')
  const reviewLabel = `Review ${pluralize(changes.length, 'change')}`
  let attention: string | undefined
  let accessibleReviewLabel: string | undefined
  if (error) {
    attention = errorMessage(error)
    accessibleReviewLabel = `Save failed. ${reviewLabel}`
  } else if (problem) {
    attention = `Check ${problem} before saving.`
    accessibleReviewLabel = `${reviewLabel}. ${attention}`
  }
  return (
    <LinkRouteWorkspaceActions role="group" aria-label="Unsaved changes">
      <LinkRouteWorkspaceActionGroup>
        <Popover open={reviewing} onOpenChange={setReviewing}>
          <PopoverTrigger
            render={<Button ref={reviewTrigger} variant="ghost" size="sm" />}
            title={attention}
            aria-label={accessibleReviewLabel}
          >
            {(Boolean(error) || problem) && <WarningIcon />}
            {error ? 'Save failed' : reviewLabel}
          </PopoverTrigger>
          <LinkRouteWorkspaceReviewPanel align="end" finalFocus={finalFocus}>
            <LinkRouteWorkspaceReview>
              <PopoverTitle>{pluralize(changes.length, 'unsaved change')}</PopoverTitle>
              {Boolean(error) && (
                <Alert>
                  <AlertDescription>{errorMessage(error)}</AlertDescription>
                </Alert>
              )}
              {problem && (
                <Alert>
                  <AlertDescription>Check {problem} before saving.</AlertDescription>
                </Alert>
              )}
              {estimated && <Text size="sm">Estimate from the last 7 days of clicks</Text>}
              <LinkRouteWorkspaceReviewList changes={changes} impacts={impacts} />
              <Text size="sm">{note}</Text>
            </LinkRouteWorkspaceReview>
          </LinkRouteWorkspaceReviewPanel>
        </Popover>
      </LinkRouteWorkspaceActionGroup>
      <LinkRouteWorkspaceActionGroup align="end">
        <Button size="sm" disabled={saving || uploading} onClick={onDiscard}>
          Discard
        </Button>
        <Button
          size="sm"
          variant="primary"
          aria-busy={saving || undefined}
          disabled={saving || uploading || problem !== null}
          onClick={onSave}
        >
          {saving && <Spinner />}Save changes <CommandShortcut>{save}</CommandShortcut>
        </Button>
      </LinkRouteWorkspaceActionGroup>
    </LinkRouteWorkspaceActions>
  )
}
