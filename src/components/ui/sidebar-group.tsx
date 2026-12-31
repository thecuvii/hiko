import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'

// A SidebarGroupLabel over its SidebarMenuItems.
export function SidebarGroup(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.group)} />
}

const styles = stylex.create({
  group: {
    display: { default: 'flex', [breakpoints.tablet]: 'contents' },
    flexDirection: 'column',
    gap: 4,
  },
})
