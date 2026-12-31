import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { focusRing } from '@/styles/focus-ring'

// Authored tags keep their full text; long badges scroll within their metadata column.
export function LinksTableTags(props: ComponentProps<'div'>) {
  return <div tabIndex={0} aria-label="Tags" {...props} {...stylex.props(styles.tags, focusRing.inside)} />
}

const styles = stylex.create({
  tags: { minWidth: 0, maxWidth: '100%', overflowX: 'auto', overscrollBehaviorX: 'contain' },
})
