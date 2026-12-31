import * as stylex from '@stylexjs/stylex'
import { Combobox } from '@base-ui/react/combobox'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { content, text } from '@/styles/tokens.stylex'

// The typing area after the chips; ComboboxChips draws the field around it.
export function ComboboxInput(props: ComponentProps<typeof Combobox.Input>) {
  return <Combobox.Input {...props} {...stylex.props(styles.input)} />
}

const styles = stylex.create({
  input: {
    flexGrow: 1,
    minWidth: 96,
    height: 24,
    padding: 0,
    borderWidth: 0,
    fontFamily: 'inherit',
    // 16px on phones keeps iOS from zooming into the field.
    fontSize: { default: text.md, [breakpoints.phone]: 16 },
    color: content.primary,
    backgroundColor: 'transparent',
    outline: 'none',
    '::placeholder': { color: content.placeholder },
  },
})
