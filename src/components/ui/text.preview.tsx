import * as stylex from '@stylexjs/stylex'
import { Text } from './text'

export default function TextPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <Text size="sm">size</Text>
      <Text>Enter your email and we will send you a sign-in code.</Text>
      <Text size="sm">Enter your email and we will send you a sign-in code.</Text>
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 16 },
})
