import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// Holds the from and to date inputs of a custom range side by side.
export function AnalyticsDateRange(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.range)} />
}

const styles = stylex.create({
  range: { display: 'flex', alignItems: 'center', gap: space.xs, width: 280 },
})
