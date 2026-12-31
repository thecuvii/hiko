import * as stylex from '@stylexjs/stylex'
import { space } from '@/styles/tokens.stylex'
import { LinkStatusDot } from './link-status-dot'

export default function LinkStatusDotPreview() {
  return (
    <div {...stylex.props(styles.column)}>
      <LinkStatusDot variant="active">Active</LinkStatusDot>
      <LinkStatusDot variant="expired">Expired</LinkStatusDot>
      <LinkStatusDot variant="archived">Archived</LinkStatusDot>
    </div>
  )
}

const styles = stylex.create({
  column: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: space.sm },
})
