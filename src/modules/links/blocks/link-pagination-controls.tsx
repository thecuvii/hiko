import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// Paging under the links table: LinkPaginationSizeTrigger, LinkPaginationSummary, then previous and next.
export function LinkPaginationControls(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.pagination)} />
}

const styles = stylex.create({
  pagination: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: space.sm,
    minWidth: 0,
    minHeight: 32,
  },
})
