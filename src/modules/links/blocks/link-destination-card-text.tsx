import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { text } from '@/styles/tokens.stylex'

// The card's text: the title in bold, then LinkDestinationCardDescription lines.
export function LinkDestinationCardText(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.text)} />
}

const styles = stylex.create({
  text: { padding: 12, overflowWrap: 'anywhere', fontSize: text.sm },
})
