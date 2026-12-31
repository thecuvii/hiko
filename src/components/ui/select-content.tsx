import * as stylex from '@stylexjs/stylex'
import { Select } from '@base-ui/react/select'
import type { ComponentProps, ReactNode } from 'react'
import { menuStyles } from './menu-styles'

export function SelectContent({
  children,
  container,
}: {
  children: ReactNode
  container?: ComponentProps<typeof Select.Portal>['container']
}) {
  return (
    <Select.Portal container={container} {...stylex.props(styles.portal)}>
      <Select.Positioner sideOffset={4} {...stylex.props(styles.positioner)}>
        <Select.Popup {...stylex.props(menuStyles.popup)}>{children}</Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  )
}

const styles = stylex.create({
  // Custom flex and grid containers must not get a layout box for the portal.
  portal: { display: 'contents' },
  // Floating siblings share a layer; a nested select portal paints after its parent popover.
  positioner: { zIndex: 20 },
})
