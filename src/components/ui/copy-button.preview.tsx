import * as stylex from '@stylexjs/stylex'
import { Code } from './code'
import { CopyButton } from './copy-button'

export default function CopyButtonPreview() {
  return (
    <div {...stylex.props(styles.row)}>
      <Code>https://go.example.com/launch</Code>
      <CopyButton value="https://go.example.com/launch" label="Copy link" />
    </div>
  )
}

const styles = stylex.create({
  row: { display: 'flex', alignItems: 'center', gap: 4 },
})
