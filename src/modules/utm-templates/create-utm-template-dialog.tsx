import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog-content'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { UtmTemplateForm } from './utm-template-form'
import { utmTemplateDialogDescription } from './utm-template-dialog-description'
import { utmTemplates } from './utm-templates'

// Mounted only while open, so each opening starts empty.
export function CreateUtmTemplateDialog({ onClose }: { onClose: () => void }) {
  const create = utmTemplates.useCreate()
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create UTM template</DialogTitle>
          <DialogDescription>{utmTemplateDialogDescription}</DialogDescription>
        </DialogHeader>
        <UtmTemplateForm
          submitLabel="Create template"
          pending={create.isPending}
          error={create.error}
          onSubmit={(input) => create.mutate(input, { onSuccess: onClose })}
        />
      </DialogContent>
    </Dialog>
  )
}
