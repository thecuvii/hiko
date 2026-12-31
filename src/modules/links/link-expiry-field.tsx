import { useId } from 'react'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { fromDateTimeLocal } from '@/components/ui/from-date-time-local'
import { Input } from '@/components/ui/input'
import { toDateTimeLocal } from '@/components/ui/to-date-time-local'

// When the link stops redirecting, in the viewer's time zone. An untouched value keeps the exact
// stored instant, since the input only has minute precision.
export function LinkExpiryField({
  value,
  onChange,
}: {
  value: number | null
  onChange: (value: number | null) => void
}) {
  const id = useId()
  return (
    <Field>
      <FieldLabel htmlFor={id}>Expires</FieldLabel>
      <Input
        id={id}
        name="expires"
        type="datetime-local"
        value={toDateTimeLocal(value)}
        onValueChange={(next) => onChange(fromDateTimeLocal(next))}
      />
      <FieldDescription>In your local time. Expired links show visitors a notice.</FieldDescription>
    </Field>
  )
}
