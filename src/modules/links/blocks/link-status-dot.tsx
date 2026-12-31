import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, primary, radius, state, text } from '@/styles/tokens.stylex'

// A coloured dot before the status text; live links glow in the brand color.
export function LinkStatusDot({
  variant,
  children,
  ...props
}: ComponentProps<'span'> & { variant: 'active' | 'expired' | 'archived' }) {
  return (
    <span {...props} {...stylex.props(styles.status)}>
      <span aria-hidden="true" {...stylex.props(styles.dot, dots[variant])} />
      {children}
    </span>
  )
}

const styles = stylex.create({
  status: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    whiteSpace: 'nowrap',
    fontSize: text.sm,
    color: content.secondary,
  },
  dot: { width: 6, height: 6, borderRadius: radius.full },
})

const dots = stylex.create({
  active: { backgroundColor: primary.base, boxShadow: `0 0 6px ${primary.glow}` },
  expired: { backgroundColor: state.errorText },
  archived: { backgroundColor: content.disabled },
})
