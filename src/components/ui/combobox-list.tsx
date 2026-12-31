import { Combobox } from '@base-ui/react/combobox'
import type { ComponentProps } from 'react'

// Renders each of the Combobox items through its child function.
export function ComboboxList(props: ComponentProps<typeof Combobox.List>) {
  return <Combobox.List {...props} />
}
