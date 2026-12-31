import * as stylex from '@stylexjs/stylex'
import { Autocomplete } from '@base-ui/react/autocomplete'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

export function CommandGroupLabel(props: ComponentProps<typeof Autocomplete.GroupLabel>) {
  return <Autocomplete.GroupLabel {...props} {...stylex.props(styles.label)} />
}

const styles = stylex.create({
  label: {
    display: 'flex',
    alignItems: 'center',
    height: 26,
    paddingInline: 10,
    fontSize: text.sm,
    fontWeight: 500,
    color: content.tertiary,
    userSelect: 'none',
  },
})
