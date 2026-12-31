import * as stylex from '@stylexjs/stylex'
import { Input } from './input'

export default function InputPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <Input aria-label="Empty" placeholder="Placeholder" />
      <Input aria-label="Filled" defaultValue="go.example.com" />
      <Input aria-label="Disabled" disabled defaultValue="Disabled" />
      <Input aria-label="Read only" readOnly defaultValue="ada@example.com" />
    </div>
  )
}

// Shown at the width it takes in the app.
const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 412 },
})
