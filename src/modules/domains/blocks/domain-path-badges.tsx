import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'
import { domainListWidth } from './domain-list-width.stylex'

// Marks on a path such as Default, or its own state when it differs from its hostname's; it may be empty.
// In a narrow list they move under the path.
export function DomainPathBadges(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.badges)} />
}

const styles = stylex.create({
  badges: {
    gridArea: 'badges',
    display: 'flex',
    justifyContent: { default: 'flex-end', [domainListWidth.compact]: 'flex-start' },
    alignItems: 'center',
    gap: space.sm,
    minWidth: 0,
  },
})
