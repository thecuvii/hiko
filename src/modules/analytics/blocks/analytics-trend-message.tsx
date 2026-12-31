import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { timeSeriesLayout } from '@/components/charts/time-series-layout'
import { Text } from '@/components/ui/text'

// Terminal trend messages keep the same plot and axis space as loading and data.
export function AnalyticsTrendMessage(props: ComponentProps<typeof Text>) {
  return (
    <div {...stylex.props(styles.message(timeSeriesLayout.chartHeight))}>
      <Text size="sm" {...props} />
    </div>
  )
}

const styles = stylex.create({ message: (height: number) => ({ height, overflowY: 'auto', minWidth: 0 }) })
