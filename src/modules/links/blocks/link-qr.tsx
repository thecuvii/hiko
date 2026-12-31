import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// A link's QR code in a LinkQrFrame, centered over its LinkQrDownloadButtons.
export function LinkQr(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.qr)} />
}

const styles = stylex.create({
  qr: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: space.md, minWidth: 0 },
})
