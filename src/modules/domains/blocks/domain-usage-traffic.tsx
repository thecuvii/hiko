import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// Daily traffic arrives separately from domain metadata. Its metric keeps one line and width in every state.
export function DomainUsageTraffic(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.value)} />
}

const styles = stylex.create({
  value: {
    display: 'inline-flex',
    alignItems: 'center',
    width: 128,
    maxWidth: '100%',
    minHeight: '1lh',
    whiteSpace: 'nowrap',
    fontVariantNumeric: 'tabular-nums',
  },
})
