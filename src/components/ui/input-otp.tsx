import * as stylex from '@stylexjs/stylex'
import { OTPField } from '@base-ui/react/otp-field'
import type { ComponentProps } from 'react'

// A one-time code entered one character per slot: compose InputOTPGroups of InputOTPSlots, with an
// InputOTPSeparator between groups. Paste, autofill and arrow keys move across every slot.
export function InputOTP({
  xstyle,
  ...props
}: ComponentProps<typeof OTPField.Root> & { xstyle?: stylex.StyleXStyles }) {
  return <OTPField.Root {...props} {...stylex.props(styles.root, xstyle)} />
}

const styles = stylex.create({
  root: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    opacity: { default: 1, ':is([data-disabled])': 0.4 },
    cursor: { default: null, ':is([data-disabled])': 'not-allowed' },
  },
})
