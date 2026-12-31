import * as stylex from '@stylexjs/stylex'
import { primary } from './tokens.stylex'

// Keyboard focus: a 2px brand ring. Standalone controls draw it outside with a 3px gap; items packed
// into lists draw it inside so it never overlaps a neighbor.
export const focusRing = stylex.create({
  outside: {
    outline: { default: null, ':focus-visible': `2px solid ${primary.border}` },
    outlineOffset: 3,
  },
  inside: {
    outline: { default: null, ':focus-visible': `2px solid ${primary.border}` },
    outlineOffset: -2,
  },
})
