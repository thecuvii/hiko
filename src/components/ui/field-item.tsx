import { Field } from '@base-ui/react/field'
import type { ComponentProps } from 'react'

// One checkbox or radio in a Fieldset: each item labels its own control instead of sharing the field's label.
export function FieldItem(props: ComponentProps<typeof Field.Item>) {
  return <Field.Item {...props} />
}
