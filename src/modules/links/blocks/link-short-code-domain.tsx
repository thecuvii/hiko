import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// Holds the domain select at a fixed share of the row.
export function LinkShortCodeDomain(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.domain)} />
}

const styles = stylex.create({
  domain: { flexShrink: 0, width: '42%', minWidth: 0 },
})
