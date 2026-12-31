import { useId } from 'react'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { utmTemplates } from '@/modules/utm-templates/utm-templates'
import { LinkUtmFields } from './blocks/link-utm-fields'
import { LinkUtmTemplateSelect } from './link-utm-template-select'
import { utmFieldBindings } from './utm-field-bindings'

// Edits the UTM parameters of the default destination in place, by hand or from a saved template.
export function LinkUtmEditor({
  destination,
  onDestinationChange,
}: {
  destination: string
  onDestinationChange: (destination: string) => void
}) {
  const id = useId()
  const { enabled, fields } = utmFieldBindings(destination, onDestinationChange)
  const templates = utmTemplates.useOptions()
  return (
    <>
      <Field>
        <FieldDescription>
          Optional campaign parameters for the default destination only. Device and country destinations are
          not changed
        </FieldDescription>
        <FieldDescription>
          Leave a field blank to remove it. Visitor query parameters override matching destination parameters
        </FieldDescription>
        {!enabled && (
          <FieldDescription tone="error">
            Enter a valid http:// or https:// destination URL without credentials to edit UTM parameters
          </FieldDescription>
        )}
        {templates.error && (
          <Alert>
            <AlertDescription>{errorMessage(templates.error)}</AlertDescription>
          </Alert>
        )}
      </Field>
      <Field>
        <FieldLabel nativeLabel={false}>Template</FieldLabel>
        <LinkUtmTemplateSelect
          destination={destination}
          onDestinationChange={onDestinationChange}
          templates={templates}
          disabled={!enabled}
        />
        <FieldDescription>
          Choosing a template sets all five values. Blank template values remove parameters
        </FieldDescription>
      </Field>
      <LinkUtmFields>
        {fields.map(({ name, label, value, onChange }) => (
          <Field key={name}>
            <FieldLabel htmlFor={`${id}-${name}`}>{label}</FieldLabel>
            <Input
              id={`${id}-${name}`}
              name={name}
              disabled={!enabled}
              value={value}
              onValueChange={onChange}
            />
          </Field>
        ))}
      </LinkUtmFields>
    </>
  )
}
