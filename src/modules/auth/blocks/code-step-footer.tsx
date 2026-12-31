import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The quiet controls under the sign-in button: a way back to the email step and the resend control at the
// row's ends, with CodeStepResendError on its own row beneath them.
export function CodeStepFooter(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.footer)} />
}

const styles = stylex.create({
  footer: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: space.sm,
    rowGap: space.xs,
  },
})
