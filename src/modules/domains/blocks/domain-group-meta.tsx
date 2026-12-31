import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'
import { domainListWidth } from './domain-list-width.stylex'

// Quiet text about a hostname's checks, such as when it was last checked; it sits before DomainGroupChecks.
export function DomainGroupMeta(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.meta)} />
}

const styles = stylex.create({
  meta: {
    gridRow: { default: 1, [domainListWidth.compact]: 2 },
    gridColumn: {
      default: 'links-start / traffic-end',
      [domainListWidth.compact]: 'main-start / chevron-end',
    },
    justifySelf: { default: 'end', [domainListWidth.compact]: 'start' },
    fontSize: text.sm,
    color: content.secondary,
    whiteSpace: 'nowrap',
  },
})
