import * as stylex from '@stylexjs/stylex'
import { Skeleton } from '@/components/ui/skeleton'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { InboxItem } from './inbox-item'
import { InboxList } from './inbox-list'

const rows = ['58%', '44%']

// InboxItems while they load, built from the items themselves so both keep one shape.
export function InboxSkeleton() {
  return (
    <>
      <VisuallyHidden role="status">Loading what needs attention</VisuallyHidden>
      <InboxList aria-hidden="true">
        {rows.map((width) => (
          <InboxItem
            key={width}
            render={<div />}
            tag={<Skeleton width={24} height={10} xstyle={styles.tag} />}
          >
            <Skeleton width={width} xstyle={styles.line} />
            <Skeleton width="80%" height={10} xstyle={styles.line} />
          </InboxItem>
        ))}
      </InboxList>
    </>
  )
}

// Spaced like the title and description lines they stand in for.
const styles = stylex.create({
  line: { marginBlock: 3 },
  tag: { marginBlock: 4, marginInline: 'auto' },
})
