import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// Lines up a BackLink, PageHeaderSeparator, PageHeaderTitle and PageHeaderMeta on one baseline.
export function PageHeaderHeading(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.heading)} />
}

const styles = stylex.create({
  heading: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: 8,
    rowGap: 2,
    minWidth: 0,
  },
})
