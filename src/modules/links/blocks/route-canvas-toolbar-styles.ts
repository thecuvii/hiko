import * as stylex from '@stylexjs/stylex'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { background, content, effect, primary, radius, text } from '@/styles/tokens.stylex'

const DISABLED = ':is(:disabled, [data-disabled])'

// The dock shares neutral raised surfaces; disabled controls keep their material and quiet the ink.
export const routeCanvasToolbarStyles = stylex.create({
  control: {
    width: { default: 32, [breakpoints.phone]: 28 },
    height: { default: 32, [breakpoints.phone]: 28 },
    paddingInline: 0,
    borderRadius: radius.full,
    color: { default: content.secondary, [DISABLED]: content.disabled },
    opacity: { default: 1, [DISABLED]: 1 },
    backgroundColor: {
      default: background.control,
      ':hover:not(:disabled)': background.controlHover,
      ':is([data-popup-open])': background.selection,
      ':active:not(:disabled)': background.controlPressed,
    },
    boxShadow: {
      default: effect.control,
      ':is([data-popup-open])': effect.selected,
      ':active:not(:disabled)': effect.controlPressed,
    },
  },
  action: {
    width: 'auto',
    height: { default: 32, [breakpoints.phone]: 28 },
    minWidth: { default: 92, [breakpoints.phone]: 88 },
    paddingInline: { default: 12, [breakpoints.phone]: 8 },
    borderRadius: radius.full,
    gap: 6,
    fontSize: { default: text.md, [breakpoints.phone]: text.sm },
    backgroundColor: {
      default: primary.action,
      ':hover:not(:disabled)': primary.highlight,
      ':is([data-popup-open])': primary.highlight,
      ':active:not(:disabled)': primary.action,
    },
  },
  zoom: {
    width: 'auto',
    minWidth: { default: 48, [breakpoints.phone]: 44 },
    paddingInline: { default: 8, [breakpoints.phone]: 6 },
    fontSize: text.sm,
    fontVariantNumeric: 'tabular-nums',
  },
  endAction: {
    color: background.raised,
    backgroundColor: {
      default: content.primary,
      ':hover:not(:disabled)': content.secondary,
      ':active:not(:disabled)': content.primary,
    },
  },
  selected: {
    color: content.primary,
    backgroundColor: {
      default: background.selection,
      ':hover:not(:disabled)': background.selection,
      ':active:not(:disabled)': background.controlPressed,
    },
    boxShadow: { default: effect.selected, ':active:not(:disabled)': effect.controlPressed },
  },
})
