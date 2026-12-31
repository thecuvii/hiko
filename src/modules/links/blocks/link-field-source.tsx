import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// Where a field's value came from, such as fetched or edited, as an icon and a word.
export function LinkFieldSource({ icon, children, ...props }: ComponentProps<'span'> & { icon: ReactNode }) {
  return (
    <span {...props} {...stylex.props(styles.source)}>
      {icon}
      {children}
    </span>
  )
}

const styles = stylex.create({
  source: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    fontSize: text.sm,
    fontWeight: 400,
    color: content.tertiary,
  },
})
