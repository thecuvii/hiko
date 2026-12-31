import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { domainListWidth } from './domain-list-width.stylex'

// A hostname's check strip or summary, ending where its paths' chevrons end.
export function DomainGroupChecks(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.checks)} />
}

const styles = stylex.create({
  checks: {
    gridRow: { default: 1, [domainListWidth.compact]: 3 },
    gridColumn: {
      default: 'badges-start / chevron-end',
      [domainListWidth.compact]: 'main-start / chevron-end',
    },
    display: 'flex',
    justifyContent: { default: 'flex-end', [domainListWidth.compact]: 'flex-start' },
    alignItems: 'center',
    minWidth: 0,
  },
})
