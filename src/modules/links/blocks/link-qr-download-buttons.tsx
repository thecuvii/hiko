import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// One download button per QR code file format.
export function LinkQrDownloadButtons(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.buttons)} />
}

const styles = stylex.create({
  buttons: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space.xs, minWidth: 0 },
})
