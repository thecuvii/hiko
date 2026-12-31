import * as stylex from '@stylexjs/stylex'
import { Menu } from '@base-ui/react/menu'
import type { ComponentProps } from 'react'
import { menuStyles } from './menu-styles'

export function MenuContent({
  side,
  align,
  xstyle,
  ...props
}: ComponentProps<typeof Menu.Popup> &
  Pick<ComponentProps<typeof Menu.Positioner>, 'side' | 'align'> & { xstyle?: stylex.StyleXStyles }) {
  return (
    <Menu.Portal>
      <Menu.Positioner side={side} align={align} sideOffset={4}>
        <Menu.Popup {...props} {...stylex.props(menuStyles.popup, xstyle)} />
      </Menu.Positioner>
    </Menu.Portal>
  )
}
