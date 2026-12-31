import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Toolbar } from '@/components/ui/toolbar'
import { control, effect, menu, radius } from '@/styles/tokens.stylex'

const offset = 24
const inset = 4

// A toolbar floating at the bottom of the page on the menu surface; name it with aria-label and wrap each action
// in ToolbarButton. It leaves room for itself at the end of the page, so it never covers the last rows.
export function LinkSelectionBar(props: Omit<ComponentProps<typeof Toolbar>, 'xstyle'>) {
  return (
    <>
      <div aria-hidden="true" {...stylex.props(styles.room)} />
      <Toolbar {...props} xstyle={styles.bar} />
    </>
  )
}

const styles = stylex.create({
  room: { flexShrink: 0, height: `calc(${control.heightSm} + ${inset * 2 + offset}px)` },
  bar: {
    position: 'fixed',
    zIndex: 10,
    insetInlineStart: '50%',
    bottom: offset,
    transform: 'translateX(-50%)',
    flexWrap: 'nowrap',
    gap: 4,
    padding: inset,
    paddingInlineStart: 12,
    borderRadius: radius.lg,
    whiteSpace: 'nowrap',
    maxWidth: 'calc(100vw - 32px)',
    overflowX: 'auto',
    backgroundImage: `linear-gradient(in oklch, ${menu.top}, ${menu.bottom})`,
    backgroundColor: menu.bottom,
    boxShadow: effect.floating,
  },
})
