import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The audit entries list followed by AuditLogLoadMore while older entries remain; set aria-busy while another
// filter loads to dim the entries shown.
export function AuditLog(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.log)} />
}

const styles = stylex.create({
  log: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.md,
    minWidth: 0,
    opacity: { default: 1, ':is([aria-busy="true"])': 0.6 },
    transition: 'opacity 120ms',
  },
})
