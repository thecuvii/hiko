import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// Holds the control that loads older entries, centered under the list.
export function AuditLogLoadMore(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.more)} />
}

const styles = stylex.create({
  more: { display: 'flex', justifyContent: 'center' },
})
