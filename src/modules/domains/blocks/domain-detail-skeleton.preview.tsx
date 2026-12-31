import * as stylex from '@stylexjs/stylex'
import { DomainDetailSkeleton } from './domain-detail-skeleton'

export default function DomainDetailSkeletonPreview() {
  return (
    <div {...stylex.props(styles.page)}>
      <DomainDetailSkeleton />
    </div>
  )
}

const styles = stylex.create({
  // The page column's rhythm, which the skeleton relies on.
  page: { display: 'flex', flexDirection: 'column', gap: 24 },
})
