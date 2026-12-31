import * as stylex from '@stylexjs/stylex'
import { Autocomplete } from '@base-ui/react/autocomplete'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// The query field in a CommandHeader; focus starts here while the palette is open.
export function CommandInput(props: ComponentProps<typeof Autocomplete.Input>) {
  return <Autocomplete.Input autoFocus {...props} {...stylex.props(styles.input)} />
}

const styles = stylex.create({
  input: {
    flexGrow: 1,
    minWidth: 0,
    height: '100%',
    padding: 0,
    borderWidth: 0,
    fontFamily: 'inherit',
    fontSize: text.lg,
    color: content.primary,
    backgroundColor: 'transparent',
    outline: 'none',
    '::placeholder': { color: content.placeholder },
  },
})
