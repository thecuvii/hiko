import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The upload button with its notes, then a LinkSocialPreviewThumbnail of the uploaded image.
export function LinkSocialPreviewUpload(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.upload)} />
}

const styles = stylex.create({
  upload: { display: 'flex', flexDirection: 'column', gap: space.sm, minWidth: 0 },
})
