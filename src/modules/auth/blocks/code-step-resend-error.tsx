import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { state, text } from '@/styles/tokens.stylex'

// Why the last resend failed, announced as it appears; takes a full row of CodeStepFooter.
export function CodeStepResendError(props: ComponentProps<'span'>) {
  return <span role="alert" {...props} {...stylex.props(styles.error)} />
}

const styles = stylex.create({
  error: { flexBasis: '100%', fontSize: text.sm, color: state.errorText },
})
