import * as stylex from '@stylexjs/stylex'
import { Autocomplete } from '@base-ui/react/autocomplete'
import type { ComponentProps } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'

// Shown in place of the CommandList while nothing matches the query.
export function CommandEmpty(props: ComponentProps<typeof Autocomplete.Empty>) {
  return <Autocomplete.Empty {...props} {...stylex.props(styles.empty)} />
}

const styles = stylex.create({
  // Base UI keeps the element mounted; it takes no space while the list has items.
  empty: {
    paddingBlock: { default: space.xl, ':empty': 0 },
    paddingInline: space.lg,
    fontSize: text.md,
    textAlign: 'center',
    color: content.secondary,
  },
})
