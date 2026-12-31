import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { InboxIcon } from '@/components/icons/inbox-icon'
import { SidebarMenuButton } from '@/components/ui/sidebar-menu-button'
import { alert, background, content } from '@/styles/tokens.stylex'

// A bell beside the account row; render the popover trigger as it. A dot in the tone of the worst item sits on
// the bell while anything needs attention, red once something is already broken.
export function InboxTrigger({
  unread,
  tone,
  ...props
}: Omit<ComponentProps<typeof SidebarMenuButton>, 'xstyle' | 'icon' | 'children'> & {
  unread: boolean
  tone: 'error' | 'warning'
}) {
  return (
    <SidebarMenuButton {...props} xstyle={styles.trigger}>
      <InboxIcon />
      {unread && <span aria-hidden="true" {...stylex.props(styles.dot, tones[tone])} />}
    </SidebarMenuButton>
  )
}

const styles = stylex.create({
  trigger: {
    position: 'relative',
    justifyContent: 'center',
    width: 36,
    height: 36,
    padding: 0,
    color: {
      default: content.secondary,
      ':hover': content.primary,
      ':is([data-popup-open])': content.primary,
    },
  },
  // Ringed in the sidebar's own color, so it reads as cut out of the bell rather than pasted on it.
  dot: {
    position: 'absolute',
    top: 8,
    insetInlineStart: 19,
    width: 7,
    height: 7,
    borderRadius: '50%',
    boxShadow: `0 0 0 2px ${background.canvas}`,
  },
})

const tones = stylex.create({
  error: { backgroundColor: alert.errorTop },
  warning: { backgroundColor: alert.warningTop },
})
