import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, radius, space } from '@/styles/tokens.stylex'
import { domainGrid } from './domain-grid'

// One path on its hostname's grid: DomainPathLink, a DomainPathDetail with its links, DomainPathTraffic,
// DomainPathBadges and a chevron. The link's hit area covers the row. A `branch` among several paths hangs
// from the hostname on a line.
export function DomainPathRow({ branch = false, ...props }: ComponentProps<'li'> & { branch?: boolean }) {
  return <li {...props} {...stylex.props(domainGrid.columns, styles.row, branch && domainGrid.branch)} />
}

const styles = stylex.create({
  row: {
    position: 'relative',
    minHeight: 36,
    // Keeps a narrow list's two-line rows apart.
    paddingBlock: space.sm,
    borderRadius: radius.sm,
    backgroundColor: { default: 'transparent', ':hover': background.subtle },
  },
})
