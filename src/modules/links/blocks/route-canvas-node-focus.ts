import * as stylex from '@stylexjs/stylex'
import { primary, radius } from '@/styles/tokens.stylex'

const KEYBOARD_FOCUS = ':focus-visible:not(.selected)'

const styles = stylex.create({
  wrapper: {
    borderRadius: radius.lg,
    outline: 'none',
    // Paint above the child's raised shadow so keyboard focus matches the selected card's bright ring.
    '::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      zIndex: 1,
      borderRadius: 'inherit',
      pointerEvents: 'none',
      opacity: { default: 0, [KEYBOARD_FOCUS]: 1 },
      outline: `2px solid ${primary.focus}`,
      outlineOffset: 0,
      boxShadow: `0 0 0 4px ${primary.glow}`,
    },
  },
})

// Consumers attach the wrapper class without importing styling machinery into the route behavior.
export const routeCanvasNodeFocus = stylex.props(styles.wrapper).className
