import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { content, text } from '@/styles/tokens.stylex'

export function SidebarGroupLabel(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.label)} />
}

const styles = stylex.create({
  label: {
    display: { default: 'block', [breakpoints.tablet]: 'none' },
    paddingInline: 10,
    marginBottom: 6,
    fontSize: text.sm,
    fontWeight: 500,
    color: content.tertiary,
  },
})
