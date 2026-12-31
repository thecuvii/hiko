import * as stylex from '@stylexjs/stylex'
import { Skeleton } from '@/components/ui/skeleton'
import { chartFrame } from './chart-frame'
import { timeSeriesLayout } from './time-series-layout'

// Loading owns the same plot, axis band and legend slots as the populated chart, after its gutter.
export function TimeSeriesSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading chart"
      {...stylex.props(styles.chart(timeSeriesLayout.gap), chartFrame.afterGutter)}
    >
      <Skeleton shape="block" height={timeSeriesLayout.plotHeight} />
      <Skeleton shape="block" height={timeSeriesLayout.axisHeight} />
      <div {...stylex.props(styles.legend(timeSeriesLayout.legendHeight))}>
        <Skeleton width={80} height={10} />
      </div>
    </div>
  )
}

const styles = stylex.create({
  chart: (gap: number) => ({ display: 'flex', flexDirection: 'column', gap, minWidth: 0 }),
  legend: (height: number) => ({ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', height }),
})
