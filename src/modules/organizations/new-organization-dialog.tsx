import { useState } from 'react'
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

export function NewOrganizationDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const create = organizations.useCreate()
  const change = (next: boolean) => {
    if (!next) create.reset()
    onOpenChange(next)
  }
  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New organization</DialogTitle>
          <DialogDescription>
            Organizations keep their own links, domains, members and keys.
          </DialogDescription>
        </DialogHeader>
        <NewOrganizationForm
          pending={create.isPending}
          error={create.error}
          onSubmit={(name) => create.mutate(name, { onSuccess: () => change(false) })}
        />
      </DialogContent>
    </Dialog>
  )
}

// Mounts with the open dialog, so every opening starts with an empty name.
function NewOrganizationForm({
  pending,
  error,
  onSubmit,
}: {
  pending: boolean
  error: Error | null
  onSubmit: (name: string) => void
}) {
  const [name, setName] = useState('')
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(name)
      }}
    >
      <FieldGroup>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input required value={name} onValueChange={setName} />
        </Field>
        {error && (
          <Alert>
            <AlertDescription>{errorMessage(error)}</AlertDescription>
          </Alert>
        )}
        <DialogFooter>
          <DialogClose render={<Button />}>Cancel</DialogClose>
          <Button type="submit" variant="primary" disabled={pending}>
            Create organization
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  )
}
