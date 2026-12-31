import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { space } from '@/styles/tokens.stylex'

// A link at a glance: its site icon beside a LinkIdentityTitle over a LinkIdentityMeta. Spaced, the two lines
// stand a little apart, for lists that give each link more room.
export function LinkIdentity({
  icon,
  spaced = false,
  children,
  ...props
}: ComponentProps<'div'> & { icon: ReactNode; spaced?: boolean }) {
  return (
    <div {...props} {...stylex.props(styles.identity)}>
      {icon}
      <div {...stylex.props(styles.lines, spaced && styles.spaced)}>{children}</div>
    </div>
  )
}

const styles = stylex.create({
  identity: { display: 'flex', alignItems: 'center', gap: space.md, minWidth: 0 },
  lines: { display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 },
  spaced: { gap: 5 },
})
