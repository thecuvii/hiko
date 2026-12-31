import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'

// Pinned to the bottom of the column; beside the header in the folded bar.
export function SidebarFooter(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.footer)} />
}

const styles = stylex.create({
  footer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    gridColumn: 2,
    gridRow: 1,
    marginTop: { default: 'auto', [breakpoints.tablet]: 0 },
    minWidth: 0,
  },
})
