import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// A titled group of related content within a page: a SectionHeader, then the content.
export function Section({ xstyle, ...props }: ComponentProps<'section'> & { xstyle?: stylex.StyleXStyles }) {
  return <section {...props} {...stylex.props(styles.section, xstyle)} />
}

const styles = stylex.create({
  section: { display: 'flex', flexDirection: 'column', gap: space.md, minWidth: 0 },
})
