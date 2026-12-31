import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { dashboardTiers } from '@/components/layout/dashboard-tiers.stylex'
import { space } from '@/styles/tokens.stylex'

// Recent links retain their table-like columns; movers line up identity and a shared-scale change bar.
// The frame around the list is the container its rows measure, so a compact card's recent links drop the
// trend column.
export function HomeLinkList({ variant, ...props }: ComponentProps<'ul'> & { variant: 'recent' | 'movers' }) {
  return (
    <div {...stylex.props(styles.frame)}>
      <ul {...props} {...stylex.props(styles.list, variants[variant])} />
    </div>
  )
}

const styles = stylex.create({
  frame: { containerType: 'inline-size', minWidth: 0 },
  list: {
    display: 'grid',
    columnGap: space.lg,
    margin: 0,
    padding: 0,
    listStyle: 'none',
    minWidth: 0,
  },
})

const variants = stylex.create({
  recent: {
    gridTemplateColumns: {
      default: 'minmax(0, 1fr) auto auto',
      [dashboardTiers.compact]: 'minmax(0, 1fr) auto',
    },
  },
  movers: {
    gridTemplateColumns: {
      default: 'minmax(0, 1fr) minmax(160px, 50%)',
      [dashboardTiers.compact]: 'minmax(0, 1fr) auto',
      [dashboardTiers.wide]: 'minmax(0, 1fr) minmax(200px, 44%) auto',
    },
    columnGap: space.lg,
  },
})
