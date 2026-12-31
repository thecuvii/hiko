import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// A quiet fact about a path, such as how many links it has or that it is the default; numbers align right.
export function DomainPathDetail({
  numeric = false,
  ...props
}: ComponentProps<'span'> & { numeric?: boolean }) {
  return <span {...props} {...stylex.props(styles.detail, numeric && styles.numeric)} />
}

const styles = stylex.create({
  detail: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontSize: text.sm,
    color: content.secondary,
  },
  numeric: { textAlign: 'right', fontVariantNumeric: 'tabular-nums' },
})
