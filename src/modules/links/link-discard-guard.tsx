import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog-content'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { useFocusReturn } from './use-focus-return'

// Asks before unsaved edits are thrown away, such as when leaving a page or closing the composer.
// Mount it only while asking; staying returns focus to where it was.
export function LinkDiscardGuard({
  title,
  description,
  stay,
  onStay,
  onDiscard,
  disabled = false,
}: {
  title: string
  description: string
  // The label of the way back, such as Stay or Keep editing.
  stay: string
  onStay: () => void
  onDiscard: () => void
  disabled?: boolean
}) {
  const finalFocus = useFocusReturn()
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onStay()
      }}
    >
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button autoFocus onClick={onStay}>
            {stay}
          </Button>
          <Button variant="danger" disabled={disabled} onClick={onDiscard}>
            Discard
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
