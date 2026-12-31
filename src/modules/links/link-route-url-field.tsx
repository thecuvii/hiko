import { useId } from 'react'
import type { ReactNode } from 'react'
import { DestinationArrowIcon } from '@/components/icons/destination-arrow-icon'
import { FieldDescription } from '@/components/ui/field-description'
import { RouteInspectorField } from '@/modules/links/blocks/route-inspector-field'
import { LinkDestinationInput } from './link-destination-input'
import { validDestination } from './valid-destination'

export function LinkRouteUrlField({
  label = 'Destination URL',
  value,
  placeholder = 'https://example.com/page',
  description,
  onChange,
}: {
  label?: string
  value: string
  placeholder?: string
  description?: ReactNode
  onChange: (value: string) => void
}) {
  const id = useId()
  const invalid = Boolean(value.trim()) && !validDestination(value.trim())
  return (
    <RouteInspectorField
      label={label}
      icon={<DestinationArrowIcon />}
      htmlFor={id}
      invalid={invalid}
      description={description}
    >
      <LinkDestinationInput
        id={id}
        aria-invalid={invalid || undefined}
        placeholder={placeholder}
        value={value}
        onValueChange={onChange}
      />
      {invalid && (
        <FieldDescription tone="error">
          Enter a full http:// or https:// URL without a username or password.
        </FieldDescription>
      )}
    </RouteInspectorField>
  )
}
