import * as stylex from '@stylexjs/stylex'
import { OTPField } from '@base-ui/react/otp-field'
import type { ComponentProps } from 'react'
import { background, border, content, effect, radius, state, text } from '@/styles/tokens.stylex'

const FIRST = ':first-child'
const INVALID = ':is([data-invalid])'
const INVALID_FOCUS = ':is([data-invalid]):focus'

// One character of an InputOTP. The first slot carries the field's label; the others announce only their
// place, so they drop the label reference that would override it.
export function InputOTPSlot(props: ComponentProps<typeof OTPField.Input>) {
  return (
    <OTPField.Input
      {...props}
      {...stylex.props(styles.slot)}
      render={(slotProps, slot) => (
        <input
          {...slotProps}
          {...(slot.index > 0 && {
            'aria-label': `Character ${slot.index + 1} of ${slot.length}`,
            'aria-labelledby': undefined,
          })}
        />
      )}
    />
  )
}

const styles = stylex.create({
  slot: {
    boxSizing: 'border-box',
    width: 40,
    height: 44,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderRadius: 0,
    outline: 'none',
    fontFamily: 'inherit',
    fontSize: text.xl,
    fontWeight: 500,
    fontVariantNumeric: 'tabular-nums',
    textAlign: 'center',
    color: content.primary,
    caretColor: content.primary,
    cursor: 'text',
    // The group draws the outer edge; slots add the hairline before them and a brand border when focused.
    backgroundColor: { default: 'transparent', ':focus': background.controlFocused },
    boxShadow: {
      default: `inset 1px 0 0 ${border.default}`,
      [FIRST]: 'none',
      ':focus': effect.controlFocus,
      [INVALID]: `inset 0 0 0 1px ${state.errorText}`,
      [INVALID_FOCUS]: `inset 0 0 0 2px ${state.errorText}`,
    },
    borderStartStartRadius: { default: 0, [FIRST]: radius.sm },
    borderEndStartRadius: { default: 0, [FIRST]: radius.sm },
    borderStartEndRadius: { default: 0, ':last-child': radius.sm },
    borderEndEndRadius: { default: 0, ':last-child': radius.sm },
    transitionProperty: 'background-color, box-shadow',
    transitionDuration: '120ms',
    transitionTimingFunction: 'ease-out',
  },
})
