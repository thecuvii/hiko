import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, primary } from '@/styles/tokens.stylex'

// The filter's icon, or a check in the brand color once the filter is set.
export function LinkFiltersTabIcon({
  variant = 'default',
  ...props
}: ComponentProps<'span'> & { variant?: 'default' | 'set' }) {
  return <span aria-hidden="true" {...props} {...stylex.props(styles.icon, variants[variant])} />
}

const styles = stylex.create({
  icon: { display: 'flex', flexShrink: 0 },
})

const variants = stylex.create({
  default: { color: content.secondary },
  set: { color: primary.base },
})
