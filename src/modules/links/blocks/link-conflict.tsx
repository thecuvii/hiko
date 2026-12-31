import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { border, space } from '@/styles/tokens.stylex'

// Two LinkConflictSides next to each other: what changed elsewhere, then what you changed.
export function LinkConflict({ stacked = false, ...props }: ComponentProps<'div'> & { stacked?: boolean }) {
  return <div {...props} {...stylex.props(styles.conflict, stacked && styles.stacked)} />
}

const styles = stylex.create({
  stacked: { gridTemplateColumns: 'minmax(0, 1fr)' },
  conflict: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: space.lg,
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: border.subtle,
  },
})
