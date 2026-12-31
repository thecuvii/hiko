import { Toolbar } from '@base-ui/react/toolbar'
import type { ComponentProps } from 'react'

// Makes a control a toolbar stop, such as render={<Button />}, a select trigger or a popover trigger.
export function ToolbarButton(props: ComponentProps<typeof Toolbar.Button>) {
  return <Toolbar.Button {...props} />
}
