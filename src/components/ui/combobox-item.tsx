import * as stylex from '@stylexjs/stylex'
import { Combobox } from '@base-ui/react/combobox'
import type { ComponentProps, ReactNode } from 'react'
import { menuStyles } from './menu-styles'

// The icon sits in its own slot so it takes the quieter icon color.
export function ComboboxItem({
  icon,
  children,
  ...props
}: ComponentProps<typeof Combobox.Item> & { icon?: ReactNode }) {
  return (
    <Combobox.Item {...props} {...stylex.props(menuStyles.item)}>
      {icon && <span {...stylex.props(menuStyles.icon)}>{icon}</span>}
      {children}
    </Combobox.Item>
  )
}
