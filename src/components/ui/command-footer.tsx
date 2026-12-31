import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, border, content, space, text } from '@/styles/tokens.stylex'

// The bottom bar of a CommandContent: a description or key hints at the start, actions at the end.
export function CommandFooter(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.footer)} />
}

const styles = stylex.create({
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: space.sm,
    flexShrink: 0,
    minHeight: 44,
    paddingBlock: 6,
    paddingInline: space.lg,
    paddingInlineEnd: 8,
    boxSizing: 'border-box',
    fontSize: text.sm,
    color: content.secondary,
    backgroundColor: background.band,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: border.default,
  },
})
