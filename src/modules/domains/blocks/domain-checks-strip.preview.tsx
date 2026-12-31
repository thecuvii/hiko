import * as stylex from '@stylexjs/stylex'
import { Card } from '@/components/ui/card'
import { space } from '@/styles/tokens.stylex'
import { DomainChecksStrip } from './domain-checks-strip'

const days = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    key: String(index),
    status: [count - 13, count - 12, count - 2].includes(index) ? ('failed' as const) : ('ok' as const),
    label: `Day ${31 - count + index}`,
  }))

// The compact strip from the domain list for a month-old domain and a 12-day-old one, then the wide strips
// that fill a domain page's card.
export default function DomainChecksStripPreview() {
  return (
    <div {...stylex.props(styles.stack)}>
      <DomainChecksStrip label="Checks for example.com, last 30 days" segments={days(30)} />
      <DomainChecksStrip label="Checks for go.example.net, last 30 days" segments={days(12)} />
      <Card>
        <DomainChecksStrip label="Checks for example.com, last 30 days" segments={days(30)} wide />
        <DomainChecksStrip label="Checks for go.example.net, last 30 days" segments={days(12)} wide />
      </Card>
    </div>
  )
}

const styles = stylex.create({
  stack: { display: 'flex', flexDirection: 'column', gap: space.lg },
})
