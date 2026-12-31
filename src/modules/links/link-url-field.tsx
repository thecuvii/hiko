import { useId } from 'react'
import type { ReactNode } from 'react'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { LinkDestinationInput } from './link-destination-input'
import { validDestination } from './valid-destination'

// A destination URL, checked as it is typed once it is not blank.
export function LinkUrlField({
  label,
  value,
  placeholder,
  description,
  onChange,
}: {
  label: string
  value: string
  placeholder: string
  description?: ReactNode
  onChange: (value: string) => void
}) {
  const id = useId()
  const invalid = Boolean(value.trim()) && !validDestination(value.trim())
  return (
    <Field invalid={invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <LinkDestinationInput
        id={id}
        aria-invalid={invalid || undefined}
        placeholder={placeholder}
        value={value}
        onValueChange={onChange}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
      {invalid && (
        <FieldDescription tone="error">
          Enter a full http:// or https:// URL without a username or password.
        </FieldDescription>
      )}
    </Field>
  )
}
