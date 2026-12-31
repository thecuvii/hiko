import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog-content'
import { CreateApiKeyForm } from './create-api-key-form'

export function CreateApiKeyDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <CreateApiKeyForm onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
