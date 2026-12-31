import * as stylex from '@stylexjs/stylex'
import { space } from '@/styles/tokens.stylex'
import { LinkDestinationHealth } from './link-destination-health'

// Each finding of a destination check that visitors may not get past.
export default function LinkDestinationHealthPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <LinkDestinationHealth>Destination not found, checked 2 hours ago</LinkDestinationHealth>
      <LinkDestinationHealth>Destination failing, checked 5 minutes ago</LinkDestinationHealth>
      <LinkDestinationHealth>Destination unreachable, checked 1 day ago</LinkDestinationHealth>
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: space.md },
})
