import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DialogClose } from '@/components/ui/dialog-close'
import { DialogContent } from '@/components/ui/dialog-content'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { pluralize } from '@/components/ui/pluralize'
import { Spinner } from '@/components/ui/spinner'
import { links } from './links'

// Deletes archived links for good. Undo cannot bring them back, so this is the one place that asks first.
// Closes once the links are gone; the outcome is reported in a toast. Mount it only while open.
export function DeleteLinksDialog({
  ids,
  onClose,
  onDeleted,
}: {
  ids: string[]
  onClose: () => void
  onDeleted?: () => void
}) {
  const change = links.useChange()
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {ids.length === 1 ? 'Delete link forever' : `Delete ${pluralize(ids.length, 'link')} forever`}
          </DialogTitle>
          <DialogDescription>
            {ids.length === 1
              ? 'Its short URL becomes free to reuse and its history is lost. This cannot be undone'
              : 'Their short URLs become free to reuse and their history is lost. This cannot be undone'}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={async (event) => {
            event.preventDefault()
            if (change.isPending) return
            try {
              // Awaited here: callbacks passed to mutate would be dropped once this dialog unmounts.
              await change.mutateAsync({ ids, action: 'delete' })
            } catch {
              // The error is reported in a toast; the dialog stays open to retry.
              return
            }
            onClose()
            onDeleted?.()
          }}
        >
          <DialogFooter>
            <DialogClose render={<Button />}>Cancel</DialogClose>
            <Button type="submit" variant="danger" aria-busy={change.isPending}>
              {change.isPending && <Spinner />}
              Delete forever
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
