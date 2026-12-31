import { useNavigate } from '@tanstack/react-router'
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
import { members } from './members'

// Mount it only while open.
export function LeaveOrganizationDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const leave = members.useLeave()
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Leave organization</DialogTitle>
          <DialogDescription>
            You will lose access to this organization. The last owner cannot leave.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            leave.mutate(undefined, { onSuccess: () => void navigate({ to: '/' }) })
          }}
        >
          <FieldGroup>
            {leave.error && (
              <Alert>
                <AlertDescription>{errorMessage(leave.error)}</AlertDescription>
              </Alert>
            )}
            <DialogFooter>
              <DialogClose render={<Button />}>Cancel</DialogClose>
              <Button type="submit" variant="danger" disabled={leave.isPending}>
                Leave organization
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}
