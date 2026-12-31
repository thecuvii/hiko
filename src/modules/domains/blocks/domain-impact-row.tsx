import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'

// One consequence; a figure that belongs to it can follow in a DomainImpactFigure at the end of the row.
export function DomainImpactRow({ quiet = false, ...props }: ComponentProps<'p'> & { quiet?: boolean }) {
  return <p {...props} {...stylex.props(styles.row, quiet && styles.quiet)} />
}

const styles = stylex.create({
  row: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: space.md,
    rowGap: 2,
    margin: 0,
  },
  quiet: { fontSize: text.sm, color: content.secondary },
})
