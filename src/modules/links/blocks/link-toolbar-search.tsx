import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// Holds the search field: it grows with the row up to a readable width.
export function LinkToolbarSearch(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.search)} />
}

const styles = stylex.create({
  search: { flexGrow: 1, flexBasis: 240, maxWidth: 360 },
})
