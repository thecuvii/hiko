import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { content, space } from '@/styles/tokens.stylex'
import { Heading } from './heading'

export function CardTitle({
  icon,
  children,
  xstyle,
  ...props
}: ComponentProps<'h3'> & { icon?: ReactNode; xstyle?: stylex.StyleXStyles }) {
  return (
    <Heading level={3} {...props} xstyle={[styles.title, xstyle]}>
      {icon && (
        <span aria-hidden="true" {...stylex.props(styles.icon)}>
          {icon}
        </span>
      )}
      <span {...stylex.props(styles.label)}>{children}</span>
    </Heading>
  )
}

const styles = stylex.create({
  title: { display: 'flex', alignItems: 'center', gap: space.sm, minWidth: 0 },
  icon: { display: 'flex', alignItems: 'center', flexShrink: 0, color: content.secondary },
  label: { minWidth: 0, overflowWrap: 'anywhere' },
})
