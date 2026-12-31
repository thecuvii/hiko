import * as stylex from '@stylexjs/stylex'
import { Combobox } from '@base-ui/react/combobox'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// Shown in place of the list while nothing matches.
export function ComboboxEmpty(props: ComponentProps<typeof Combobox.Empty>) {
  return <Combobox.Empty {...props} {...stylex.props(styles.empty)} />
}

const styles = stylex.create({
  // Base UI keeps the element mounted; it takes no space while empty.
  empty: {
    paddingInline: 8,
    paddingBlock: { default: 6, ':empty': 0 },
    fontSize: text.sm,
    color: content.secondary,
  },
})
