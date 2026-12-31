import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'
import { analyticsStatLayout } from './analytics-stat-layout'

export function AnalyticsStatLabel({ icon, children, ...props }: ComponentProps<'p'> & { icon?: ReactNode }) {
  return (
    <p {...props} {...stylex.props(styles.label(analyticsStatLayout.labelHeight))}>
      {icon && (
        <span aria-hidden="true" {...stylex.props(styles.icon)}>
          {icon}
        </span>
      )}
      <span {...stylex.props(styles.text)}>{children}</span>
    </p>
  )
}

const styles = stylex.create({
  label: (minHeight: number) => ({
    minHeight,
    display: 'flex',
    alignItems: 'center',
    gap: space.xs,
    margin: 0,
    lineHeight: '18px',
    fontSize: text.sm,
    color: content.secondary,
  }),
  icon: { display: 'flex', flexShrink: 0, color: content.tertiary },
  text: { minWidth: 0, overflowWrap: 'anywhere' },
})
