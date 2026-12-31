import * as stylex from '@stylexjs/stylex'
import { Skeleton } from '@/components/ui/skeleton'
import { radius, space } from '@/styles/tokens.stylex'

// Traffic while its first data loads: the headline figure and the change badge beside it, the plot, its axis
// and the reading under it.
export function HomeTrafficSkeleton() {
  return (
    <div aria-hidden="true" {...stylex.props(styles.skeleton)}>
      <div {...stylex.props(styles.headline)}>
        <Skeleton width={132} height={30} />
        <Skeleton width={48} height={20} xstyle={styles.badge} />
      </div>
      <Skeleton shape="block" xstyle={styles.plot} />
      <Skeleton height={26} xstyle={styles.axis} />
      <Skeleton width={260} height={12} />
    </div>
  )
}

const styles = stylex.create({
  skeleton: { display: 'flex', flexDirection: 'column', flexGrow: 1, gap: space.sm, minHeight: 0 },
  headline: { display: 'flex', alignItems: 'flex-end', gap: space.md, marginBottom: space.sm },
  badge: { borderRadius: radius.sm },
  plot: { flexGrow: 1, minHeight: 120, height: 'auto' },
  axis: { borderRadius: radius.full },
})
