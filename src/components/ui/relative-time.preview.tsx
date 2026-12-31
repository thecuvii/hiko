import * as stylex from '@stylexjs/stylex'
import { RelativeTime } from './relative-time'
import { Text } from './text'
import { useNow } from './use-now'

export default function RelativeTimePreview() {
  const now = useNow()
  return (
    <div {...stylex.props(styles.specimens)}>
      <Text>
        Last used <RelativeTime value={now} />
      </Text>
      <Text>
        Last used <RelativeTime value={now - 3 * 60 * 60 * 1000} />
      </Text>
      <Text>
        Expires <RelativeTime value={now + 7 * 24 * 60 * 60 * 1000} />
      </Text>
      <Text>
        Compact{' '}
        {[0, 2 * 60_000, 3 * 60 * 60_000, 2 * 24 * 60 * 60_000, 12 * 24 * 60 * 60_000].map((age) => (
          <span key={age} {...stylex.props(styles.compact)}>
            <RelativeTime value={now - age} compact />
          </span>
        ))}
      </Text>
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 16 },
  compact: { marginInlineStart: 12 },
})
