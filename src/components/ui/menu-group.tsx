import { Menu } from '@base-ui/react/menu'
import type { ComponentProps } from 'react'

// Names a run of items with a MenuGroupLabel.
export function MenuGroup(props: ComponentProps<typeof Menu.Group>) {
  return <Menu.Group {...props} />
}
