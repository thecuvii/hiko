import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// Secondary body copy.
export function Text({
  size = 'md',
  xstyle,
  ...props
}: ComponentProps<'p'> & { size?: 'md' | 'sm'; xstyle?: stylex.StyleXStyles }) {
  return <p {...props} {...stylex.props(styles.text, sizes[size], xstyle)} />
}

const styles = stylex.create({
  text: { margin: 0, color: content.secondary, lineHeight: 1.6 },
})

const sizes = stylex.create({
  md: {},
  sm: { fontSize: text.sm },
})
