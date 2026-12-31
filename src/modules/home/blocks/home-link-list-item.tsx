import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { border } from '@/styles/tokens.stylex'

// One link in a HomeLinkList; its cells take the list's columns in order. A recent link's cells share its last
// line's baseline, so the trend's zero line and the count sit level with where the link goes.
export function HomeLinkListItem({
  variant = 'recent',
  ...props
}: ComponentProps<'li'> & { variant?: 'recent' | 'movers' }) {
  return <li {...props} {...stylex.props(styles.item, variant === 'movers' && styles.mover)} />
}

const styles = stylex.create({
  item: {
    gridColumn: '1 / -1',
    display: 'grid',
    gridTemplateColumns: 'subgrid',
    alignItems: 'last baseline',
    minHeight: 36,
    // Room enough that each link's two lines read as one entry, apart from the next.
    paddingBlock: 10,
    boxSizing: 'border-box',
    borderTopWidth: { default: 1, ':first-child': 0 },
    borderTopStyle: 'solid',
    borderTopColor: border.subtle,
  },
  // Movers drop the row padding, so each row's zero segment meets the next and the bars share one axis.
  mover: { height: 40, paddingBlock: 0, alignItems: 'center' },
})
