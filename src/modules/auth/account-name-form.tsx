import { useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { session } from './session'
import { Card } from '@/components/ui/card'
import { CardFooter } from '@/components/ui/card-footer'

// The person's name, editable, above the email they sign in with; Save is enabled once the name changes.
export function AccountNameForm() {
  const user = session.useUser()
  const rename = session.useRename()
  const [draft, setDraft] = useState<string | undefined>()
  const saved = user?.name ?? ''
  const name = draft ?? saved
  return (
    <Card
      render={
        <form
          onSubmit={(event) => {
            event.preventDefault()
            // A successful save clears only the submitted draft, retaining any newer typing.
            rename.mutate(name, {
              onSuccess: () => setDraft((current) => (current === name ? undefined : current)),
            })
          }}
        />
      }
    >
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input required autoComplete="name" value={name} onValueChange={setDraft} />
      </Field>
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Input value={user?.email ?? ''} readOnly />
        <FieldDescription>You sign in with codes sent to this address.</FieldDescription>
      </Field>
      {rename.error && (
        <Alert>
          <AlertDescription>{errorMessage(rename.error)}</AlertDescription>
        </Alert>
      )}
      <CardFooter>
        <Button type="submit" variant="primary" disabled={rename.isPending || name.trim() === saved}>
          Save
        </Button>
      </CardFooter>
    </Card>
  )
}
