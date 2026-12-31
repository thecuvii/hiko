import { useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { DialogClose } from '@/components/ui/dialog-close'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { FieldGroup } from '@/components/ui/field-group'
import { invitations } from './invitations'
import { invitableRoles } from './permissions'
import { RoleSelect } from './role-select'

// Sits inside the invite dialog, whose footer it fills.
export function InviteByEmailForm({ onSent }: { onSent: () => void }) {
  const send = invitations.useSend()
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<(typeof invitableRoles)[number]>('viewer')
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        send.mutate({ email, role }, { onSuccess: onSent })
      }}
    >
      <FieldGroup>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input type="email" required autoFocus value={email} onValueChange={setEmail} />
        </Field>
        <Field>
          <FieldLabel nativeLabel={false}>Role</FieldLabel>
          <RoleSelect roles={invitableRoles} value={role} onValueChange={setRole} />
        </Field>
        {send.error && (
          <Alert>
            <AlertDescription>{errorMessage(send.error)}</AlertDescription>
          </Alert>
        )}
        <DialogFooter>
          <DialogClose render={<Button />}>Cancel</DialogClose>
          <Button type="submit" variant="primary" disabled={send.isPending}>
            {send.isPending ? 'Sending…' : 'Send invitation'}
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  )
}
