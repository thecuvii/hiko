import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'
import { breakpoints } from '@/styles/breakpoints.stylex'

// What changed since the rows were ordered, such as "23 new clicks" and a button to re-sort, pushed to the
// end of LinksTableSummary. Keep it mounted, even when empty, so a live region announces what appears.
export function LinksTableSummaryUpdate(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.update)} />
}

const styles = stylex.create({
  update: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.sm,
    gridColumn: '1 / -1',
    justifyContent: 'flex-end',
    minHeight: { default: 28, [breakpoints.phone]: 36 },
    minWidth: 0,
    fontSize: text.sm,
    color: content.secondary,
    fontVariantNumeric: 'tabular-nums',
  },
})
