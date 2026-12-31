import { useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardFooter } from '@/components/ui/card-footer'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { organizations } from '@/modules/organizations/organizations'
import { domains } from './domains'

// An empty field clears the fallback; Save is enabled once the address changes.
export function DomainFallbackForm({ id }: { id: string }) {
  const domain = domains.useOne(id)
  const save = domains.useSetFallback(id)
  const canEdit = organizations.useCan('domains:write')
  const [draft, setDraft] = useState<string | undefined>()
  if (!domain) return null
  const value = draft ?? domain.fallbackUrl ?? ''
  const next = value.trim() || null
  return (
    <Card
      render={
        <form
          onSubmit={(event) => {
            event.preventDefault()
            // A successful save clears only the submitted draft, retaining any newer typing.
            save.mutate(next, {
              onSuccess: () => setDraft((current) => (current === value ? undefined : current)),
            })
          }}
        />
      }
    >
      <Field>
        <FieldLabel>Fallback URL</FieldLabel>
        <Input
          type="url"
          inputMode="url"
          placeholder="https://example.com"
          readOnly={!canEdit}
          value={value}
          onValueChange={setDraft}
        />
        <FieldDescription>
          Visitors go here from the domain root, unknown short codes and paths, and expired or archived links.
          Leave it empty to show a not-found page.
        </FieldDescription>
      </Field>
      {save.error && (
        <Alert>
          <AlertDescription>{errorMessage(save.error)}</AlertDescription>
        </Alert>
      )}
      {canEdit && (
        <CardFooter>
          <Button type="submit" variant="primary" disabled={save.isPending || next === domain.fallbackUrl}>
            Save
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
