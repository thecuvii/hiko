import * as stylex from '@stylexjs/stylex'
import { Heading } from './heading'

export default function HeadingPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <Heading level={1}>Sign in to Hiko</Heading>
      <Heading level={2}>Links</Heading>
      <Heading level={3}>Usage</Heading>
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 16 },
})
