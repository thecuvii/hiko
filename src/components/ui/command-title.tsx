import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// Takes the CommandInput's place in a CommandHeader once a command is chosen and only needs confirming.
export function CommandTitle(props: ComponentProps<'h2'>) {
  return <h2 {...props} {...stylex.props(styles.title)} />
}

const styles = stylex.create({
  title: {
    flexGrow: 1,
    minWidth: 0,
    margin: 0,
    overflow: 'hidden',
    fontSize: text.lg,
    fontWeight: 500,
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    color: content.primary,
  },
})
