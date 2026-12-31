import * as stylex from '@stylexjs/stylex'
import { Badge } from './badge'
import { Text } from './text'

const tones = ['neutral', 'primary', 'success', 'warning', 'error'] as const

// Each row compares one prop; the tone row uses the label variant and the variant row the neutral tone.
export default function BadgePreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">tone</Text>
        <div {...stylex.props(styles.row)}>
          {tones.map((tone) => (
            <Badge key={tone} tone={tone}>
              Active
            </Badge>
          ))}
        </div>
      </div>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">variant</Text>
        <div {...stylex.props(styles.row)}>
          <Badge>404</Badge>
          <Badge variant="code">404</Badge>
        </div>
      </div>
      <div {...stylex.props(styles.comparison)}>
        <Text size="sm">tone, code variant</Text>
        <div {...stylex.props(styles.row)}>
          {tones.map((tone) => (
            <Badge key={tone} tone={tone} variant="code">
              404
            </Badge>
          ))}
        </div>
      </div>
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 24 },
  comparison: { display: 'flex', flexDirection: 'column', gap: 8 },
  row: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
})
