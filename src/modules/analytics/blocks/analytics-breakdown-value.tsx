import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content } from '@/styles/tokens.stylex'

export function AnalyticsBreakdownValue(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.value)} />
}

const styles = stylex.create({
  value: { position: 'relative', fontVariantNumeric: 'tabular-nums', color: content.secondary },
})
