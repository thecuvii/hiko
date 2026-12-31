import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// A diff of edited fields, one LinkChange per row, with fields, values and impact in aligned columns.
export function LinkChanges(props: ComponentProps<'ul'>) {
  return <ul {...props} {...stylex.props(styles.changes)} />
}

const styles = stylex.create({
  changes: {
    display: 'grid',
    gridTemplateColumns: 'max-content minmax(0, 1fr) max-content',
    columnGap: space.lg,
    rowGap: space.xs,
    margin: 0,
    padding: 0,
    listStyle: 'none',
    maxHeight: 180,
    overflowY: 'auto',
  },
})
