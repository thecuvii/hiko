import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content } from '@/styles/tokens.stylex'
import { domainGrid } from './domain-grid'

// A hostname's row on the grid its paths share: its icon, DomainGroupTitle, DomainGroupMeta and
// DomainGroupChecks, so every group and path lines up.
export function DomainGroupHeader(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(domainGrid.columns, styles.header)} />
}

const styles = stylex.create({
  header: { minHeight: 32, color: content.secondary },
})
