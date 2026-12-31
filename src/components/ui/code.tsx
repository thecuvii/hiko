import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, content, font, radius, text } from '@/styles/tokens.stylex'

export function Code(props: ComponentProps<'code'>) {
  return <code {...props} {...stylex.props(styles.code)} />
}

const styles = stylex.create({
  code: {
    paddingBlock: 1,
    paddingInline: 5,
    borderRadius: radius.xs,
    fontFamily: font.mono,
    fontSize: text.sm,
    color: content.primary,
    backgroundColor: background.raised,
    overflowWrap: 'anywhere',
  },
})
