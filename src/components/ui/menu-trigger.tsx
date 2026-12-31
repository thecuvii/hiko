import { Menu as BaseMenu } from '@base-ui/react/menu'
import type { ComponentProps } from 'react'

// Render it as the control that opens the menu, such as render={<Button />}.
export function MenuTrigger(props: ComponentProps<typeof BaseMenu.Trigger>) {
  return <BaseMenu.Trigger {...props} />
}
