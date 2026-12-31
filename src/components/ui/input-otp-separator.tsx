import * as stylex from '@stylexjs/stylex'
import { OTPField } from '@base-ui/react/otp-field'
import type { ComponentProps } from 'react'
import { content, radius } from '@/styles/tokens.stylex'

// A short dash between InputOTPGroups, such as the middle of a six-digit code.
export function InputOTPSeparator(props: ComponentProps<typeof OTPField.Separator>) {
  return <OTPField.Separator {...props} {...stylex.props(styles.separator)} />
}

const styles = stylex.create({
  separator: { width: 8, height: 2, borderRadius: radius.full, backgroundColor: content.tertiary },
})
