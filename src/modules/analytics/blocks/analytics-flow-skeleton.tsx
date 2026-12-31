import * as stylex from '@stylexjs/stylex'
import { Skeleton } from '@/components/ui/skeleton'
import { space } from '@/styles/tokens.stylex'
import { flowChartLayout } from '@/components/charts/flow-chart-layout'

// The flow's footprint while it loads: two columns of nodes with room for the bands between them.
export function AnalyticsFlowSkeleton() {
  return (
    <div role="status" aria-label="Loading flow" {...stylex.props(styles.flow(flowChartLayout.height))}>
      {[0, 1].map((column) => (
        <div key={column} {...stylex.props(styles.column)}>
          {[64, 44, 30, 18, 12].map((height, index) => (
            <Skeleton key={index} shape="block" width={120} height={height} />
          ))}
        </div>
      ))}
    </div>
  )
}

const styles = stylex.create({
  flow: (height: number) => ({
    display: 'flex',
    justifyContent: 'space-between',
    height,
    boxSizing: 'border-box',
    paddingBlock: space.sm,
  }),
  column: { display: 'flex', flexDirection: 'column', gap: 10 },
})
