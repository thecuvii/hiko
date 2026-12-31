import * as stylex from '@stylexjs/stylex'
import { Combobox } from '@base-ui/react/combobox'
import type { ComponentProps } from 'react'
import { background, control, effect, radius, space } from '@/styles/tokens.stylex'

// The text field of a multiple combobox: chosen ComboboxChips, then the ComboboxInput; lit while any part has focus.
// The input group draws the field and is what ComboboxContent anchors to, so the popup spans the whole field.
export function ComboboxChips(props: ComponentProps<typeof Combobox.Chips>) {
  return (
    <Combobox.InputGroup {...stylex.props(styles.field)}>
      <Combobox.Chips {...props} {...stylex.props(styles.chips)} />
    </Combobox.InputGroup>
  )
}

const styles = stylex.create({
  field: {
    display: 'flex',
    alignItems: 'center',
    minHeight: control.height,
    paddingBlock: 4,
    // The typing area starts where other text fields start their text.
    paddingInlineStart: control.paddingInline,
    paddingInlineEnd: space.sm,
    boxSizing: 'border-box',
    borderRadius: radius.sm,
    cursor: 'text',
    backgroundColor: { default: background.control, ':focus-within': background.controlFocused },
    boxShadow: { default: effect.control, ':focus-within': effect.controlFocus },
  },
  chips: {
    display: 'flex',
    flexGrow: 1,
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
  },
})
