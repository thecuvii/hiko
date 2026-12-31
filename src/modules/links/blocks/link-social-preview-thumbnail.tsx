import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// A thumbnail of the uploaded image, letterboxed to keep its proportions.
export function LinkSocialPreviewThumbnail(props: ComponentProps<'img'>) {
  return <img referrerPolicy="no-referrer" {...props} {...stylex.props(styles.thumbnail)} />
}

const styles = stylex.create({
  thumbnail: { width: 160, height: 100, maxWidth: '100%', objectFit: 'contain' },
})
