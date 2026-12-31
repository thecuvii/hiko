import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background } from '@/styles/tokens.stylex'

const SELECTED = ':is([data-selected])'

// Rows light up on hover; a selected row stays raised. Header cells paint over both.
export function TableRow({
  selected,
  xstyle,
  ...props
}: ComponentProps<'tr'> & { selected?: boolean; xstyle?: stylex.StyleXStyles }) {
  return <tr data-selected={selected || undefined} {...props} {...stylex.props(styles.row, xstyle)} />
}

const styles = stylex.create({
  row: {
    backgroundColor: {
      default: 'transparent',
      ':hover:not([data-selected])': background.selection,
      [SELECTED]: background.raised,
    },
  },
})
