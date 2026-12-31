import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background } from '@/styles/tokens.stylex'

// A wide social image, cropped to the card.
export function LinkDestinationCardImage({
  failed = false,
  ...props
}: ComponentProps<'img'> & { failed?: boolean }) {
  return (
    <div {...stylex.props(styles.frame)}>
      <img
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        {...props}
        {...stylex.props(styles.image, failed && styles.failed)}
      />
    </div>
  )
}

const styles = stylex.create({
  frame: {
    width: '100%',
    aspectRatio: '1200 / 630',
    maxHeight: 180,
    overflow: 'hidden',
    backgroundColor: background.inset,
  },
  image: { display: 'block', width: '100%', height: '100%', objectFit: 'cover' },
  failed: { visibility: 'hidden' },
})
