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
import { utmTemplates } from './utm-templates'

// Asks before a template is deleted. Mounted only while open.
export function DeleteUtmTemplateDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const template = utmTemplates.useOne(id)
  const remove = utmTemplates.useDelete(id)
  if (!template) return null
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete {template.name}</DialogTitle>
          <DialogDescription>Links that already use its values keep them.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            remove.mutate(undefined, { onSuccess: onClose })
          }}
        >
          <FieldGroup>
            {remove.error && (
              <Alert>
                <AlertDescription>{errorMessage(remove.error)}</AlertDescription>
              </Alert>
            )}
            <DialogFooter>
              <DialogClose render={<Button />}>Cancel</DialogClose>
              <Button type="submit" variant="danger" disabled={remove.isPending}>
                Delete template
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}
