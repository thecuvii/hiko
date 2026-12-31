import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { space } from '@/styles/tokens.stylex'

// Identity takes the first column, ahead of the change bar and the change.
export function HomeMoverIdentity({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span {...stylex.props(styles.identity)}>
      {icon}
      {children}
    </span>
  )
}

const styles = stylex.create({
  identity: {
    gridColumn: '1',
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    minWidth: 0,
    lineHeight: '20px',
  },
})
