import * as stylex from '@stylexjs/stylex'
import { Field } from './field'
import { FieldDescription } from './field-description'
import { FieldLabel } from './field-label'
import { Input } from './input'
import { Text } from './text'

const tones = ['neutral', 'error', 'warning', 'success'] as const

// The tone comparison keeps one field and one message; only the description tone changes.
export default function FieldPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <Text size="sm">FieldDescription tone</Text>
      {tones.map((tone) => (
        <Field key={tone}>
          <FieldLabel>Short code</FieldLabel>
          <Input defaultValue="spring-sale" />
          <FieldDescription tone={tone}>Visitors open go.example.com/spring-sale.</FieldDescription>
        </Field>
      ))}
      <Text size="sm">Invalid</Text>
      <Field invalid>
        <FieldLabel>Short code</FieldLabel>
        <Input defaultValue="launch" aria-invalid />
        <FieldDescription tone="error">This short code is taken.</FieldDescription>
      </Field>
    </div>
  )
}

// Shown at the width it takes in the app.
const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 412 },
})
