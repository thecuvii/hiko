import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'

// One SidebarMenuButton and, while it is open, its SidebarMenuSub.
export function SidebarMenuItem(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.item)} />
}

const styles = stylex.create({
  item: {
    display: { default: 'flex', [breakpoints.tablet]: 'contents' },
    flexDirection: 'column',
    gap: 4,
  },
})
