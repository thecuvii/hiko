import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'

// Quiet text at the end of a menu item, such as what the action would stop, read before choosing it.
export function DomainMenuHint(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.hint)} />
}

const styles = stylex.create({
  hint: {
    marginInlineStart: 'auto',
    paddingInlineStart: space.lg,
    fontSize: text.sm,
    color: content.secondary,
    whiteSpace: 'nowrap',
  },
})
