import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// Counting and unavailable analytics keep the graph's place without inventing values.
export function LinksTableSummaryTrendSlot(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.slot)} />
}

const styles = stylex.create({
  slot: { display: 'flex', alignItems: 'center', width: 160, height: 24 },
})
