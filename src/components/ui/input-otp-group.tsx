import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, effect, radius } from '@/styles/tokens.stylex'

// Slots joined into one field: a single outline around them and a hairline between neighbours.
export function InputOTPGroup(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.group)} />
}

const styles = stylex.create({
  group: {
    display: 'flex',
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: background.control,
    boxShadow: effect.control,
  },
})
