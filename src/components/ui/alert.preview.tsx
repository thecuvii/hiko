import * as stylex from '@stylexjs/stylex'
import { Alert } from './alert'
import { AlertAction } from './alert-action'
import { AlertDescription } from './alert-description'
import { Button } from './button'
import { Text } from './text'

const tones = ['error', 'warning', 'neutral'] as const

// The tone comparison keeps the same message and action; the width comparison shows how the action wraps.
export default function AlertPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">tone</Text>
        {tones.map((tone) => (
          <Alert key={tone} tone={tone}>
            <AlertDescription>The DNS record was not found yet.</AlertDescription>
            <AlertAction>
              <Button size="sm">Check again</Button>
            </AlertAction>
          </Alert>
        ))}
      </div>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">Without an action</Text>
        <Alert>
          <AlertDescription>The DNS record was not found yet.</AlertDescription>
        </Alert>
      </div>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">A long message at the width of a narrow column</Text>
        <Alert tone="neutral" xstyle={styles.narrow}>
          <AlertDescription>
            Archived 2 minutes ago by you. Visitors get the unavailable page. Delete it forever from the More
            actions menu.
          </AlertDescription>
          <AlertAction>
            <Button size="sm">Restore</Button>
          </AlertAction>
        </Alert>
      </div>
    </div>
  )
}

// Shown at the width it takes in the app.
const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 720 },
  comparison: { display: 'flex', flexDirection: 'column', gap: 8 },
  // Wraps, so the action stays on the first line.
  narrow: { maxWidth: 420 },
})
