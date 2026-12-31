import * as stylex from '@stylexjs/stylex'
import { Alert } from './alert'
import { AlertDescription } from './alert-description'
import { Field } from './field'
import { FieldDescription } from './field-description'
import { FieldGroup } from './field-group'
import { FieldLabel } from './field-label'
import { Input } from './input'

export default function FieldGroupPreview() {
  return (
    <div {...stylex.props(styles.frame)}>
      <FieldGroup>
        <Field>
          <FieldLabel>Domain</FieldLabel>
          <Input defaultValue="example.com" />
          <FieldDescription>Its zone must be in the Cloudflare account this instance uses.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>Path</FieldLabel>
          <Input defaultValue="/go" />
          <FieldDescription>Links will look like example.com/go/launch.</FieldDescription>
        </Field>
        <Alert>
          <AlertDescription>This hostname and path overlap an existing connection.</AlertDescription>
        </Alert>
      </FieldGroup>
    </div>
  )
}

// Shown at the width of a dialog's content, where forms are used.
const styles = stylex.create({
  frame: { maxWidth: 412 },
})
