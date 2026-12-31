import * as stylex from '@stylexjs/stylex'
import { content } from '@/styles/tokens.stylex'

// A remote image can fail after the rest of its card loads; its status keeps a line from the first frame.
export function LinkDestinationImageStatus({ failed }: { failed: boolean }) {
  return (
    <p aria-live="polite" {...stylex.props(styles.status)}>
      {failed ? 'Image unavailable' : null}
    </p>
  )
}

const styles = stylex.create({
  status: { margin: 0, marginTop: 4, minHeight: '1lh', color: content.secondary },
})
