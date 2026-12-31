import * as stylex from '@stylexjs/stylex'
import { Card } from './card'
import { Skeleton } from './skeleton'
import { Text } from './text'

export default function SkeletonPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">shape</Text>
        <div {...stylex.props(styles.shapes)}>
          <Skeleton width={120} />
          <Skeleton shape="block" width={120} height={48} />
          <Skeleton shape="circle" />
        </div>
      </div>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">In a card</Text>
        <Card xstyle={styles.card}>
          <div {...stylex.props(styles.row)}>
            <Skeleton shape="circle" />
            <div {...stylex.props(styles.lines)}>
              <Skeleton width="40%" />
              <Skeleton width="70%" />
            </div>
          </div>
          <Skeleton shape="block" height={120} />
        </Card>
      </div>
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 24 },
  comparison: { display: 'flex', flexDirection: 'column', gap: 8 },
  shapes: { display: 'flex', alignItems: 'center', gap: 16 },
  card: { display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 480 },
  row: { display: 'flex', alignItems: 'center', gap: 12 },
  lines: { display: 'flex', flexDirection: 'column', gap: 8, flexGrow: 1 },
})
