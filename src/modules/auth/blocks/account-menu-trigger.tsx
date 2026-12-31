import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { SidebarMenuButton } from '@/components/ui/sidebar-menu-button'
import { breakpoints } from '@/styles/breakpoints.stylex'

// The account row at the foot of the sidebar; render the menu trigger as it. In the folded bar it holds the avatar.
export function AccountMenuTrigger(props: Omit<ComponentProps<typeof SidebarMenuButton>, 'xstyle'>) {
  return <SidebarMenuButton size="lg" {...props} xstyle={styles.trigger} />
}

const styles = stylex.create({
  trigger: {
    width: 'auto',
    flexGrow: { default: 1, [breakpoints.tablet]: 0 },
    flexShrink: 1,
    height: 44,
    paddingInlineEnd: { default: 10, [breakpoints.tablet]: 6 },
  },
})
