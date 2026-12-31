import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, border, radius, space } from '@/styles/tokens.stylex'

// What opens under a LinkNode: its fields, or its details for people who cannot edit, then
// LinkNodePanelActions.
export function LinkNodePanel(props: ComponentProps<'div'>) {
  return <div role="region" {...props} {...stylex.props(styles.panel)} />
}

const styles = stylex.create({
  panel: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.lg,
    width: 'min(560px, 100%)',
    padding: space.lg,
    boxSizing: 'border-box',
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: border.subtle,
    borderRadius: radius.md,
    backgroundColor: background.subtle,
  },
})
