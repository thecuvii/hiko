import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, border, content, space, text } from '@/styles/tokens.stylex'

export function TableHead({ xstyle, ...props }: ComponentProps<'th'> & { xstyle?: stylex.StyleXStyles }) {
  return <th {...props} {...stylex.props(styles.head, xstyle)} />
}

const styles = stylex.create({
  head: {
    height: 40,
    paddingBlock: 0,
    paddingInline: { default: space.md, ':first-child': space.lg, ':last-child': space.lg },
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: border.subtle,
    verticalAlign: 'middle',
    fontSize: text.md,
    fontWeight: 500,
    color: content.primary,
    // A band just below the card surface, so the header stays part of the card.
    backgroundColor: background.band,
    whiteSpace: 'nowrap',
  },
})
