import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'
import { domainListWidth } from './domain-list-width.stylex'

// A hostname's DomainGroupName, then its state, above its paths.
export function DomainGroupTitle(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.title)} />
}

const styles = stylex.create({
  title: {
    gridRow: 1,
    gridColumn: { default: 'main', [domainListWidth.compact]: 'main-start / chevron-end' },
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    minWidth: 0,
  },
})
