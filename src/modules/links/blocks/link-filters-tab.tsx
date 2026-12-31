import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { content, menu, radius, space, text } from '@/styles/tokens.stylex'

const OPEN = ':is([aria-pressed="true"])'

// One filter in the left pane; aria-pressed marks the one whose options are shown.
export function LinkFiltersTab(props: ComponentProps<'button'>) {
  return <button type="button" {...props} {...stylex.props(styles.tab, focusRing.inside)} />
}

const styles = stylex.create({
  tab: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    height: 32,
    paddingInline: space.sm,
    borderWidth: 0,
    borderRadius: radius.md,
    fontFamily: 'inherit',
    fontSize: text.md,
    textAlign: 'left',
    color: content.primary,
    cursor: 'pointer',
    backgroundColor: { default: 'transparent', ':hover': menu.highlight, [OPEN]: menu.highlight },
  },
})
