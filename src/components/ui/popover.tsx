import { Popover as BasePopover } from '@base-ui/react/popover'
import type { ComponentProps } from 'react'

// Owns the open state; compose PopoverTrigger and PopoverContent inside.
export function Popover(props: ComponentProps<typeof BasePopover.Root>) {
  return <BasePopover.Root {...props} />
}
