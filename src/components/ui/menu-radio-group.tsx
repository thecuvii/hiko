import { Menu } from '@base-ui/react/menu'
import type { ComponentProps } from 'react'

// One choice among its MenuRadioItems.
export function MenuRadioGroup(props: ComponentProps<typeof Menu.RadioGroup>) {
  return <Menu.RadioGroup {...props} />
}
