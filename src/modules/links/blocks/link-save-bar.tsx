import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, border, effect, radius, space } from '@/styles/tokens.stylex'

// Unsaved edits, held at the bottom of the window while the page scrolls: a LinkSaveBarHeader,
// LinkChanges or a LinkConflict, then a LinkSaveBarFooter.
export function LinkSaveBar({
  presentation = 'page',
  ...props
}: ComponentProps<'section'> & { presentation?: 'page' | 'inline' }) {
  return <section {...props} {...stylex.props(styles.bar, presentation === 'inline' && styles.inline)} />
}

const styles = stylex.create({
  inline: {
    position: 'static',
    bottom: 'auto',
    zIndex: 'auto',
    borderWidth: 0,
    borderRadius: 0,
    boxShadow: 'none',
    backgroundColor: 'transparent',
  },
  bar: {
    position: 'sticky',
    bottom: space.lg,
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: space.md,
    padding: space.lg,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: border.default,
    borderRadius: radius.lg,
    backgroundColor: background.surface,
    boxShadow: effect.overlay,
  },
})
