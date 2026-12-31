import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { content, space } from '@/styles/tokens.stylex'

// A visit's readable value stays beside its identifying icon, including when metadata wraps.
export function LinkVisitIdentity({
  icon,
  children,
  ...props
}: ComponentProps<'span'> & { icon: ReactNode }) {
  return (
    <span {...props} {...stylex.props(styles.identity)}>
      <span aria-hidden="true" {...stylex.props(styles.icon)}>
        {icon}
      </span>
      <span {...stylex.props(styles.label)}>{children}</span>
    </span>
  )
}

const styles = stylex.create({
  identity: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.xs,
    minWidth: 0,
    maxWidth: '100%',
    verticalAlign: 'middle',
  },
  icon: { display: 'flex', alignItems: 'center', flexShrink: 0, color: content.tertiary },
  label: { minWidth: 0, overflowWrap: 'anywhere' },
})
