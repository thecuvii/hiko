import * as stylex from '@stylexjs/stylex'
import { Spinner } from '@/components/ui/spinner'
import { content, space } from '@/styles/tokens.stylex'

// The invitation's name and role determine its layout, so reveal its details only when they are known.
export function InvitePreviewPending() {
  return (
    <div role="status" aria-busy="true" {...stylex.props(styles.pending)}>
      <Spinner />
      Loading invitation
    </div>
  )
}

const styles = stylex.create({
  pending: { display: 'flex', alignItems: 'center', gap: space.sm, color: content.secondary },
})
