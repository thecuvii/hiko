import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { text } from '@/styles/tokens.stylex'

const tags = { 1: 'h1', 2: 'h2', 3: 'h3' } as const

export function Heading({
  level,
  xstyle,
  ...props
}: ComponentProps<'h2'> & { level: 1 | 2 | 3; xstyle?: stylex.StyleXStyles }) {
  const Tag = tags[level]
  return <Tag {...props} {...stylex.props(styles.heading, levels[level], xstyle)} />
}

const styles = stylex.create({
  heading: { margin: 0, fontWeight: 600, lineHeight: 1.3, letterSpacing: '-0.01em' },
})

const levels = stylex.create({
  1: { fontSize: text.xxl },
  2: { fontSize: text.xl },
  3: { fontSize: text.md, letterSpacing: 'normal' },
})
