import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// A card's header: a CardTitle in the first row, what runs under it in the next, and CardActions at the end of
// the title's row.
export function CardHeader(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.header)} />
}

const styles = stylex.create({
  header: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    columnGap: space.md,
    rowGap: 2,
    minWidth: 0,
  },
})
