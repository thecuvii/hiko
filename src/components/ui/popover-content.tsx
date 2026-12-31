import * as stylex from '@stylexjs/stylex'
import { Popover } from '@base-ui/react/popover'
import type { ComponentProps } from 'react'
import { menuStyles } from './menu-styles'

// A floating panel on the menu surface for richer content than a menu.
export function PopoverContent({
  align,
  side,
  anchor,
  xstyle,
  container,
  ...props
}: ComponentProps<typeof Popover.Popup> &
  Pick<ComponentProps<typeof Popover.Positioner>, 'align' | 'side' | 'anchor'> & {
    xstyle?: stylex.StyleXStyles
    container?: ComponentProps<typeof Popover.Portal>['container']
  }) {
  return (
    <Popover.Portal container={container} {...stylex.props(styles.portal)}>
      <Popover.Positioner
        align={align}
        side={side}
        anchor={anchor}
        sideOffset={6}
        {...stylex.props(styles.positioner)}
      >
        <Popover.Popup {...props} {...stylex.props(menuStyles.popup, xstyle)} />
      </Popover.Positioner>
    </Popover.Portal>
  )
}

const styles = stylex.create({
  // Custom flex and grid containers must not get a layout box for the portal.
  portal: { display: 'contents' },
  positioner: { zIndex: 20 },
})
