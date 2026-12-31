import { useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { Code } from '@/components/ui/code'
import { CopyButton } from '@/components/ui/copy-button'
import { DialogClose } from '@/components/ui/dialog-close'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldLabel } from '@/components/ui/field-label'
import { lifetimeOptions } from '@/components/ui/lifetime-options'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { FieldGroup } from '@/components/ui/field-group'
import { InviteLinkReveal } from './blocks/invite-link-reveal'
import { inviteLinks } from './invite-links'
import { invitableRoles } from './permissions'
import { RoleSelect } from './role-select'

const lifetimes = lifetimeOptions([1, 7, 30])

// Creates a link for the chosen role and shows the newest one once. Sits inside the invite dialog.
export function InviteByLinkForm() {
  const create = inviteLinks.useCreate()
  const [role, setRole] = useState<(typeof invitableRoles)[number]>('viewer')
  const [days, setDays] = useState(7)
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        create.mutate({ role, days })
      }}
    >
      <FieldGroup>
        <Field>
          <FieldLabel nativeLabel={false}>Role</FieldLabel>
          <RoleSelect roles={invitableRoles} value={role} onValueChange={setRole} />
        </Field>
        <Field>
          <FieldLabel nativeLabel={false}>Expires after</FieldLabel>
          <Select
            items={lifetimes}
            value={days}
            onValueChange={(next) => {
              const lifetime = lifetimes.find((option) => option.value === next)
              if (lifetime) setDays(lifetime.value)
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {lifetimes.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        {create.data && (
          <Alert tone="neutral">
            <AlertDescription>
              <InviteLinkReveal>
                <Code>{create.data}</Code>
                <CopyButton value={create.data} label="Copy invite link" />
              </InviteLinkReveal>
              Copy this link now. It is only shown once.
            </AlertDescription>
          </Alert>
        )}
        {create.error && (
          <Alert>
            <AlertDescription>{errorMessage(create.error)}</AlertDescription>
          </Alert>
        )}
        <DialogFooter>
          <DialogClose render={<Button />}>{create.data ? 'Done' : 'Cancel'}</DialogClose>
          <Button type="submit" variant="primary" disabled={create.isPending}>
            {create.data ? 'Create another' : 'Create link'}
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  )
}
