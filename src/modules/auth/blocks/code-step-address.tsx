import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content } from '@/styles/tokens.stylex'

// The address the code was sent to, inside the instructions above the code step. It moves to the next line
// whole rather than breaking at a hyphen; only an address wider than the column wraps. Punctuation that
// follows it goes inside, so it never starts a line.
export function CodeStepAddress(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.address)} />
}

const styles = stylex.create({
  address: { display: 'inline-block', maxWidth: '100%', color: content.primary },
})
