import { Toolbar } from '@base-ui/react/toolbar'
import type { ComponentProps } from 'react'

// Makes a text input a toolbar stop: render={<Input />}.
export function ToolbarInput(props: ComponentProps<typeof Toolbar.Input>) {
  return <Toolbar.Input {...props} />
}
