import * as stylex from '@stylexjs/stylex'
import { Field } from './field'
import { FieldLabel } from './field-label'
import { Textarea } from './textarea'

export default function TextareaPreview() {
  return (
    <div {...stylex.props(styles.frame)}>
      <Field>
        <FieldLabel>Note</FieldLabel>
        <Textarea rows={3} placeholder="Only visible to your organization" />
      </Field>
    </div>
  )
}

// Shown at the width of a dialog's content, where it is used.
const styles = stylex.create({
  frame: { maxWidth: 412 },
})
