import * as stylex from '@stylexjs/stylex'
import { Combobox } from '@base-ui/react/combobox'
import type { ComponentProps } from 'react'
import { menuStyles } from './menu-styles'

// The suggestion popup under the field; holds a ComboboxEmpty and a ComboboxList.
export function ComboboxContent(props: ComponentProps<typeof Combobox.Popup>) {
  return (
    <Combobox.Portal>
      <Combobox.Positioner sideOffset={4}>
        <Combobox.Popup {...props} {...stylex.props(menuStyles.popup)} />
      </Combobox.Positioner>
    </Combobox.Portal>
  )
}
