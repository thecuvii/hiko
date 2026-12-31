import * as stylex from '@stylexjs/stylex'
import { breakpoints } from '@/styles/breakpoints.stylex'
import {
  background,
  border,
  content,
  control,
  effect,
  primary,
  radius,
  state,
  text,
} from '@/styles/tokens.stylex'

const DISABLED = ':is(:disabled, [data-disabled])'
const INVALID = ':is([aria-invalid="true"], [data-invalid])'
const INVALID_FOCUS = ':is([aria-invalid="true"], [data-invalid]):focus'
const READ_ONLY = ':is([readonly])'
const READ_ONLY_FOCUS = ':is([readonly]):focus'
const READ_ONLY_FOCUS_VISIBLE = ':is([readonly]):focus-visible'

// Shared metrics and materials for buttons, text inputs and select triggers.
export const controlStyles = stylex.create({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: control.gap,
    height: control.height,
    paddingBlock: 0,
    paddingInline: control.paddingInline,
    boxSizing: 'border-box',
    maxWidth: '100%',
    minWidth: 0,
    borderWidth: 0,
    borderRadius: radius.sm,
    fontFamily: 'inherit',
    fontSize: text.md,
    fontWeight: 500,
    lineHeight: 'normal',
    color: content.primary,
    cursor: { default: null, [DISABLED]: 'not-allowed' },
    opacity: { default: 1, [DISABLED]: 0.4 },
    transitionProperty: 'background-color, box-shadow, color',
    transitionDuration: '120ms',
    transitionTimingFunction: 'ease-out',
  },
  // Secondary buttons and select triggers: the bordered control material that lights up on hover.
  pressable: {
    cursor: { default: 'pointer', [DISABLED]: 'not-allowed' },
    backgroundColor: {
      default: background.control,
      ':hover:not(:disabled)': background.controlHover,
      ':is([data-popup-open])': background.controlHover,
      ':active:not(:disabled)': background.controlPressed,
    },
    boxShadow: { default: effect.control, ':active:not(:disabled)': effect.controlPressed },
  },
  // Text entry: the same material; focus sinks the fill and swaps the border for a 2px brand border.
  field: {
    width: '100%',
    fontWeight: 400,
    fontSize: { default: text.md, [breakpoints.phone]: 16 },
    // A read-only value sits flat in a recessed band, without the raised material that invites typing.
    backgroundColor: {
      default: background.control,
      ':focus': background.controlFocused,
      [READ_ONLY]: background.band,
      [READ_ONLY_FOCUS]: background.band,
    },
    // An invalid value swaps the border for the error color, so the field and its message read together.
    boxShadow: {
      default: effect.control,
      ':focus': effect.controlFocus,
      [INVALID]: `inset 0 0 0 1px ${state.errorText}`,
      [INVALID_FOCUS]: `inset 0 0 0 2px ${state.errorText}`,
      [READ_ONLY]: `inset 0 0 0 1px ${border.subtle}`,
      [READ_ONLY_FOCUS]: `inset 0 0 0 1px ${border.subtle}`,
    },
    // Read-only fields still take focus to copy their value, so keyboard focus gets the standard ring.
    outline: { default: 'none', [READ_ONLY_FOCUS_VISIBLE]: `2px solid ${primary.border}` },
    outlineOffset: 3,
    cursor: { default: null, [READ_ONLY]: 'default', [DISABLED]: 'not-allowed' },
    '::placeholder': { color: content.placeholder },
  },
})
