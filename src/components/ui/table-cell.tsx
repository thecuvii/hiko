import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { border, space } from '@/styles/tokens.stylex'

export function TableCell({ xstyle, ...props }: ComponentProps<'td'> & { xstyle?: stylex.StyleXStyles }) {
  return <td {...props} {...stylex.props(styles.cell, xstyle)} />
}

const styles = stylex.create({
  cell: {
    paddingBlock: space.md,
    paddingInline: { default: space.md, ':first-child': space.lg, ':last-child': space.lg },
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: border.subtle,
    verticalAlign: 'middle',
    overflowWrap: 'anywhere',
  },
})
