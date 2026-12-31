import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// What the commands act on, at the end of the CommandHeader, such as the current page or a selection.
export function CommandContext(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.context)} />
}

const styles = stylex.create({
  context: {
    flexShrink: 0,
    maxWidth: '45%',
    overflow: 'hidden',
    fontSize: text.sm,
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    color: content.tertiary,
  },
})
