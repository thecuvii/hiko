import * as stylex from '@stylexjs/stylex'
import { Menu } from '@base-ui/react/menu'
import { CheckIcon } from '@/components/icons/check-icon'
import type { ComponentProps, ReactNode } from 'react'
import { menuStyles } from './menu-styles'

export function MenuRadioItem({
  icon,
  children,
  ...props
}: ComponentProps<typeof Menu.RadioItem> & { icon?: ReactNode }) {
  return (
    <Menu.RadioItem {...props} {...stylex.props(menuStyles.item)}>
      {icon && <span {...stylex.props(menuStyles.icon)}>{icon}</span>}
      {children}
      <Menu.RadioItemIndicator {...stylex.props(menuStyles.indicator)}>
        <CheckIcon />
      </Menu.RadioItemIndicator>
    </Menu.RadioItem>
  )
}
