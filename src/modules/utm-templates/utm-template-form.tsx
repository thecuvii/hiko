import { useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { DialogClose } from '@/components/ui/dialog-close'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldGroup } from '@/components/ui/field-group'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import type { createUtmTemplate } from './create-utm-template'
import { utmFields } from './utm-fields'

type UtmTemplateInput = Parameters<typeof createUtmTemplate>[1]

const empty: UtmTemplateInput = { name: '', source: '', medium: '', campaign: '', content: '', term: '' }

// Lives inside a dialog; remount it to start over from new initial values.
export function UtmTemplateForm({
  initial = empty,
  submitLabel,
  pending,
  error,
  onSubmit,
}: {
  initial?: UtmTemplateInput
  submitLabel: string
  pending: boolean
  error: Error | null
  onSubmit: (input: UtmTemplateInput) => void
}) {
  // Stored templates also carry ids and versions; only editable fields belong in the write contract.
  const [input, setInput] = useState<UtmTemplateInput>(() => ({
    name: initial.name,
    source: initial.source,
    medium: initial.medium,
    campaign: initial.campaign,
    content: initial.content,
    term: initial.term,
  }))
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(input)
      }}
    >
      <FieldGroup>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input
            required
            autoFocus
            maxLength={80}
            value={input.name}
            onValueChange={(name) => setInput((current) => ({ ...current, name }))}
          />
        </Field>
        {utmFields.map(({ name, label }) => (
          <Field key={name}>
            <FieldLabel>{label}</FieldLabel>
            <Input
              maxLength={200}
              value={input[name]}
              onValueChange={(value) => setInput((current) => ({ ...current, [name]: value }))}
            />
          </Field>
        ))}
        {error && (
          <Alert>
            <AlertDescription>{errorMessage(error)}</AlertDescription>
          </Alert>
        )}
        <DialogFooter>
          <DialogClose render={<Button />}>Cancel</DialogClose>
          <Button type="submit" variant="primary" disabled={pending}>
            {submitLabel}
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  )
}
