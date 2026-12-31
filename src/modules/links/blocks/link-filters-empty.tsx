import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'

// Says a filter has no values yet, on the line its first LinkFiltersOption would take.
export function LinkFiltersEmpty(props: ComponentProps<'p'>) {
  return <p {...props} {...stylex.props(styles.empty)} />
}

const styles = stylex.create({
  empty: {
    display: 'flex',
    alignItems: 'center',
    minHeight: 32,
    margin: 0,
    paddingInline: space.sm,
    fontSize: text.sm,
    color: content.secondary,
  },
})
