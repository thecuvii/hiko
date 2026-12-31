import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { text } from '@/styles/tokens.stylex'

// Scrolls horizontally on narrow screens instead of squeezing columns.
export function Table({ xstyle, ...props }: ComponentProps<'table'> & { xstyle?: stylex.StyleXStyles }) {
  return (
    <div {...stylex.props(styles.scroll)}>
      <table {...props} {...stylex.props(styles.table, xstyle)} />
    </div>
  )
}

const styles = stylex.create({
  scroll: {
    position: 'relative',
    overflowX: 'auto',
    minWidth: 0,
    maxWidth: '100%',
    overscrollBehaviorX: 'contain',
  },
  table: { width: '100%', minWidth: 720, borderCollapse: 'collapse', textAlign: 'left', fontSize: text.md },
})
