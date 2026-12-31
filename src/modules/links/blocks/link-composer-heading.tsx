import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// Titles a group of composer controls that is not one field, such as the route; reads like a field label.
export function LinkComposerHeading(props: ComponentProps<'h3'>) {
  return <h3 {...props} {...stylex.props(styles.heading)} />
}

const styles = stylex.create({
  heading: { margin: 0, fontSize: text.md, fontWeight: 500, lineHeight: 1.3, color: content.primary },
})
