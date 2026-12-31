import { useState } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog-content'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { notifyError } from '@/components/ui/notify-error'
import { ApiError } from '@/modules/api/api-error'
import { UtmTemplateForm } from './utm-template-form'
import { utmTemplateDialogDescription } from './utm-template-dialog-description'
import { utmTemplates } from './utm-templates'

// Edits stay on the version they started from; background refetches never reset typed values.
// Only after a conflicting save does the form restart from the refetched version.
export function EditUtmTemplateDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const latest = utmTemplates.useOne(id)
  const update = utmTemplates.useUpdate(id)
  const [template, setTemplate] = useState(latest)
  const [conflicted, setConflicted] = useState(false)
  if (conflicted && latest && template && latest.version !== template.version) {
    setTemplate(latest)
    setConflicted(false)
  }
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
          <DialogTitle>Edit {template.name}</DialogTitle>
          <DialogDescription>{utmTemplateDialogDescription}</DialogDescription>
        </DialogHeader>
        <UtmTemplateForm
          key={template.version}
          initial={template}
          submitLabel="Save template"
          pending={update.isPending}
          error={update.error}
          onSubmit={(input) =>
            update.mutate(
              { version: template.version, input },
              {
                onSuccess: onClose,
                onError: (error) => {
                  if (!(error instanceof ApiError)) return
                  if (error.code === 'UTM_TEMPLATE_CONFLICT') setConflicted(true)
                  // The template is gone, so there is nothing left to edit.
                  if (error.code === 'NOT_FOUND') {
                    notifyError(error)
                    onClose()
                  }
                },
              },
            )
          }
        />
      </DialogContent>
    </Dialog>
  )
}
