import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { TextMorph } from 'torph/react'
import { visuallyHidden } from '@/styles/visually-hidden'

// Torph hides the glyphs it animates from assistive technology, so the figure is read from a hidden copy.
function Glyphs(props: ComponentProps<'span'>) {
  return <span {...props} aria-hidden="true" />
}

// A figure that morphs digit by digit when its value changes, in step with a chart reading's glide.
export function MorphFigure({ children, xstyle }: { children: string; xstyle?: stylex.StyleXStyles }) {
  return (
    <>
      <TextMorph as={Glyphs} duration={180} ease="cubic-bezier(0.2, 0.7, 0.2, 1)" {...stylex.props(xstyle)}>
        {children}
      </TextMorph>
      <span {...stylex.props(visuallyHidden.root, styles.uncopied)}>{children}</span>
    </>
  )
}

const styles = stylex.create({
  // Copied text takes the visible figure only.
  uncopied: { userSelect: 'none' },
})
