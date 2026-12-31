import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { space } from '@/styles/tokens.stylex'

// Truncates so the value always fits beside it.
export function AnalyticsBreakdownLabel({
  icon,
  children,
  ...props
}: ComponentProps<'span'> & { icon?: ReactNode }) {
  return (
    <span {...props} {...stylex.props(styles.label)}>
      {icon}
      <span {...stylex.props(styles.text)}>{children}</span>
    </span>
  )
}

const styles = stylex.create({
  label: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.sm,
    minWidth: 0,
    maxWidth: '100%',
  },
  text: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
})
