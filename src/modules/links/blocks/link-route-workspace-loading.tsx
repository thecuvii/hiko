import * as stylex from '@stylexjs/stylex'
import { Spinner } from '@/components/ui/spinner'
import { content, space } from '@/styles/tokens.stylex'

export function LinkRouteWorkspaceLoading() {
  return (
    <div role="status" {...stylex.props(styles.loading)}>
      <Spinner />
      Loading route editor…
    </div>
  )
}

const styles = stylex.create({
  loading: {
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    color: content.secondary,
  },
})
