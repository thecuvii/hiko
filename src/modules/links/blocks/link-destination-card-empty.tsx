import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { EmptyStateIcon } from '@/components/ui/empty-state-icon'

// Where a LinkDestinationCard will be, at its size with an image: an EmptyState in the middle.
export function LinkDestinationCardEmpty({
  icon,
  children,
  ...props
}: ComponentProps<'div'> & { icon: ReactNode }) {
  return (
    <div {...props} {...stylex.props(styles.empty)}>
      <div aria-hidden="true" {...stylex.props(styles.image)} />
      <div aria-hidden="true" {...stylex.props(styles.text)} />
      <EmptyState xstyle={styles.message}>
        <EmptyStateIcon>{icon}</EmptyStateIcon>
        <EmptyStateDescription>{children}</EmptyStateDescription>
      </EmptyState>
    </div>
  )
}

const styles = stylex.create({
  empty: { position: 'relative' },
  // The same box as LinkDestinationCardImage, then room for a title and a line of description.
  image: { width: '100%', aspectRatio: '1200 / 630', maxHeight: 180 },
  text: { height: 64 },
  message: { position: 'absolute', inset: 0, justifyContent: 'center', paddingBlock: 0 },
})
