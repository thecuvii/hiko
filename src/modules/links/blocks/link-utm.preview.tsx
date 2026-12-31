import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { LinkNodePanel } from './link-node-panel'
import { LinkUtmFields } from './link-utm-fields'

const templates = [{ value: 'spring', label: 'Spring launch' }]
const parameters = [
  { label: 'Source', value: 'newsletter' },
  { label: 'Medium', value: 'email' },
  { label: 'Campaign', value: 'spring-launch' },
  { label: 'Content', value: '' },
  { label: 'Term', value: '' },
]

// The UTM fields as they open under the default destination node.
export default function LinkUtmPreview() {
  return (
    <LinkNodePanel aria-label="UTM parameters">
      <Field>
        <FieldDescription>
          Optional campaign parameters for the default destination only. Device and country destinations are
          not changed.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel nativeLabel={false}>Template</FieldLabel>
        <Select items={templates} defaultValue="spring">
          <SelectTrigger aria-label="UTM template">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {templates.map((template) => (
              <SelectItem key={template.value} value={template.value}>
                {template.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldDescription>
          Choosing a template sets all five values. Blank template values remove parameters.
        </FieldDescription>
      </Field>
      <LinkUtmFields>
        {parameters.map((parameter) => (
          <Field key={parameter.label}>
            <FieldLabel>{parameter.label}</FieldLabel>
            <Input defaultValue={parameter.value} />
          </Field>
        ))}
      </LinkUtmFields>
    </LinkNodePanel>
  )
}
