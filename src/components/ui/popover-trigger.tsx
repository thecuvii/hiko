import { Popover } from '@base-ui/react/popover'
import type { ComponentProps } from 'react'

// Render it as the control that opens the popover, such as render={<Button />}.
export function PopoverTrigger(props: ComponentProps<typeof Popover.Trigger>) {
  return <Popover.Trigger {...props} />
}
