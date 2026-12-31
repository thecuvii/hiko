import { Menu as BaseMenu } from '@base-ui/react/menu'
import type { ComponentProps } from 'react'

// Owns the open state; compose MenuTrigger and MenuContent inside.
export function Menu(props: ComponentProps<typeof BaseMenu.Root>) {
  return <BaseMenu.Root {...props} />
}
