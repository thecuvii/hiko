import { useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { organizations } from './organizations'
import { Card } from '@/components/ui/card'
import { CardFooter } from '@/components/ui/card-footer'

// Save appears only for people who may rename the organization and is enabled once the name changes.
export function OrganizationNameForm() {
  const organization = organizations.useCurrent()
  const rename = organizations.useRename()
  const canEdit = organizations.useCan('organization:update')
  const [draft, setDraft] = useState<string | undefined>()
  const name = draft ?? organization.name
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
        <Input required readOnly={!canEdit} value={name} onValueChange={setDraft} />
      </Field>
      {rename.error && (
        <Alert>
          <AlertDescription>{errorMessage(rename.error)}</AlertDescription>
        </Alert>
      )}
      {canEdit && (
        <CardFooter>
          <Button
            type="submit"
            variant="primary"
            disabled={rename.isPending || name.trim() === organization.name}
          >
            Save
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
