import * as stylex from '@stylexjs/stylex'
import { ListSkeleton } from './list-skeleton'

// People with a role and a menu, keys with a menu, and a log without controls, as they load.
export default function ListSkeletonPreview() {
  return (
    <div {...stylex.props(styles.frame)}>
      <ListSkeleton label="Loading people" media actions={[96, 28]} />
      <ListSkeleton label="Loading keys" media actions={[28]} rows={2} />
      <ListSkeleton label="Loading activity" media rows={4} />
    </div>
  )
}

// Settings lists sit in the 720px column.
const styles = stylex.create({
  frame: { display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 720 },
})
