import { useState } from 'react'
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
import { Field } from '@/components/ui/field'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { FieldGroup } from '@/components/ui/field-group'
import { organizations } from './organizations'

// Deleting is permanent for every member, so the organization's name must be typed first.
// Mount it only while open, so each opening starts with an empty field.
export function DeleteOrganizationDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const name = organizations.useCurrent().name
  const remove = organizations.useDelete()
  const [typed, setTyped] = useState('')
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete {name}</DialogTitle>
          <DialogDescription>
            Everything in this organization is deleted for every member. This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            remove.mutate(undefined, { onSuccess: () => void navigate({ to: '/' }) })
          }}
        >
          <FieldGroup>
            <Field>
              <FieldLabel>Type {name} to confirm</FieldLabel>
              <Input autoComplete="off" spellCheck={false} value={typed} onValueChange={setTyped} />
            </Field>
            {remove.error && (
              <Alert>
                <AlertDescription>{errorMessage(remove.error)}</AlertDescription>
              </Alert>
            )}
            <DialogFooter>
              <DialogClose render={<Button />}>Cancel</DialogClose>
              <Button type="submit" variant="danger" disabled={remove.isPending || typed.trim() !== name}>
                Delete organization
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}
