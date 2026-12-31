import * as stylex from '@stylexjs/stylex'
import { Sparkline } from './sparkline'

const rising = [2, 3, 3, 5, 4, 8, 12, 9, 14, 20, 18, 26, 31, 29]
const falling = [30, 28, 31, 22, 18, 20, 12, 9, 10, 6, 4, 5, 2, 1]
const spike = [0, 0, 0, 0, 0, 0, 8, 0, 0, 0, 0, 0, 0, 0]

export default function SparklinePreview() {
  return (
    <div {...stylex.props(styles.row)}>
      <Sparkline values={rising} label="Clicks rising over 14 days" />
      <Sparkline values={falling} label="Clicks falling over 14 days" />
      <Sparkline live values={spike} label="One day with 8 clicks over 14 days, live" />
      <Sparkline values={[0, 0, 0, 0, 0]} label="No clicks in 5 days" tone="muted" />
    </div>
  )
}

const styles = stylex.create({
  row: { display: 'flex', alignItems: 'center', gap: 24 },
})
