import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, radius } from '@/styles/tokens.stylex'

// QR codes stay black on white so every scanner reads them; the frame holds its size while the code renders.
export function LinkQrFrame({ size, ...props }: ComponentProps<'div'> & { size: number }) {
  return <div {...props} {...stylex.props(styles.frame, styles.size(size))} />
}

const styles = stylex.create({
  frame: { flexShrink: 0, overflow: 'hidden', borderRadius: radius.sm, backgroundColor: background.code },
  size: (size: number) => ({ width: size, height: size }),
})
