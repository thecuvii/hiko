import * as stylex from '@stylexjs/stylex'
import { Skeleton } from '@/components/ui/skeleton'
import { space } from '@/styles/tokens.stylex'
import { analyticsListLayout } from './analytics-list-layout'

// The compare table's footprint while it loads: a header and five rows.
export function AnalyticsCompareSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading comparison"
      {...stylex.props(styles.rows(analyticsListLayout.compareHeight))}
    >
      {[0, 1, 2, 3, 4, 5].map((row) => (
        <div key={row} {...stylex.props(styles.row)}>
          <Skeleton width="14%" />
          <Skeleton width="30%" />
          <Skeleton width="10%" />
          <Skeleton width="10%" />
          <Skeleton width="24%" />
        </div>
      ))}
    </div>
  )
}

const styles = stylex.create({
  rows: (height: number) => ({
    height,
    flexShrink: 0,
    display: 'grid',
    gridTemplateRows: 'repeat(6, minmax(0, 1fr))',
  }),
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    paddingInline: space.sm,
  },
})
