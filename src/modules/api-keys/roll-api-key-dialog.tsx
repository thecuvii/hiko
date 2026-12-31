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
import { apiKeys } from './api-keys'
import { ApiKeySecretReveal } from './api-key-secret-reveal'

// A new secret replaces the old one, which stops working at once; the new one is shown only once.
// Mounted only while open.
export function RollApiKeyDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const name = apiKeys.useOne(id)?.name ?? ''
  const roll = apiKeys.useRoll(id)
  const token = roll.data
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{token ? 'Copy your new secret' : `Roll ${name}`}</DialogTitle>
          <DialogDescription>
            {token
              ? 'This secret is only shown once. Store it somewhere safe.'
              : 'The current secret stops working immediately. Update every script using it.'}
          </DialogDescription>
        </DialogHeader>
        {token ? (
          <ApiKeySecretReveal token={token} onDone={onClose} />
        ) : (
          <>
            {roll.error && (
              <Alert>
                <AlertDescription>{errorMessage(roll.error)}</AlertDescription>
              </Alert>
            )}
            <DialogFooter>
              <DialogClose render={<Button />}>Cancel</DialogClose>
              <Button variant="danger" disabled={roll.isPending} onClick={() => roll.mutate()}>
                Roll secret
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
