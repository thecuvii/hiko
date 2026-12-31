import * as stylex from '@stylexjs/stylex'
import { Menu } from '@base-ui/react/menu'
import type { ComponentProps, ReactNode } from 'react'
import { state } from '@/styles/tokens.stylex'
import { menuStyles } from './menu-styles'

// The icon sits in its own slot so it takes the quieter icon color.
export function MenuItem({
  icon,
  variant = 'default',
  children,
  ...props
}: ComponentProps<typeof Menu.Item> & { icon?: ReactNode; variant?: 'default' | 'danger' }) {
  return (
    <Menu.Item {...props} {...stylex.props(menuStyles.item, variants[variant])}>
      {icon && <span {...stylex.props(menuStyles.icon, variants[variant])}>{icon}</span>}
      {children}
    </Menu.Item>
  )
}

// Applied to the item and its icon, since the icon slot sets its own color.
const variants = stylex.create({
  default: {},
  danger: { color: state.errorText },
})
