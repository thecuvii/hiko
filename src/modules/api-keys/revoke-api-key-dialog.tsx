import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DialogClose } from '@/components/ui/dialog-close'
import { DialogContent } from '@/components/ui/dialog-content'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { errorMessage } from '@/components/ui/error-message'
import { FieldGroup } from '@/components/ui/field-group'
import { apiKeys } from './api-keys'

// Asks before a key stops working for good. Mounted only while open.
export function RevokeApiKeyDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const name = apiKeys.useOne(id)?.name ?? ''
  const revoke = apiKeys.useRevoke(id)
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Revoke {name}</DialogTitle>
          <DialogDescription>
            Scripts and services using this key stop working immediately. This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            revoke.mutate(undefined, { onSuccess: onClose })
          }}
        >
          <FieldGroup>
            {revoke.error && (
              <Alert>
                <AlertDescription>{errorMessage(revoke.error)}</AlertDescription>
              </Alert>
            )}
            <DialogFooter>
              <DialogClose render={<Button />}>Cancel</DialogClose>
              <Button type="submit" variant="danger" disabled={revoke.isPending}>
                Revoke key
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}
