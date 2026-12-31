import * as stylex from '@stylexjs/stylex'
import { background, content, control, effect, radius, text } from '@/styles/tokens.stylex'

const SELECTED = ':is([data-active], [data-pressed], [aria-current="location"])'

// Shared by tabs, segmented controls and in-page navigation: a sunken track whose current item is a raised
// chip.
export const segmentedStyles = stylex.create({
  track: {
    display: 'flex',
    gap: 2,
    padding: 2,
    borderRadius: radius.md,
    backgroundColor: background.inset,
  },
  item: {
    flexGrow: 1,
    height: control.heightSm,
    paddingInline: 12,
    borderWidth: 0,
    borderRadius: radius.sm,
    fontFamily: 'inherit',
    fontSize: text.md,
    fontWeight: 500,
    cursor: 'pointer',
    color: { default: content.secondary, ':hover': content.primary, [SELECTED]: content.primary },
    backgroundColor: { default: 'transparent', [SELECTED]: background.selection },
    boxShadow: { default: null, [SELECTED]: effect.selected },
  },
})
