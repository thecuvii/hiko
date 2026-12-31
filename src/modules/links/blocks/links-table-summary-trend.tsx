import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Sparkline } from '@/components/charts/sparkline'

// The summed daily clicks behind LinksTableSummaryTotal, wider than a row's sparkline.
export function LinksTableSummaryTrend(props: Omit<ComponentProps<typeof Sparkline>, 'xstyle'>) {
  return <Sparkline {...props} xstyle={styles.trend} />
}

const styles = stylex.create({
  trend: { width: 160, height: 24 },
})
