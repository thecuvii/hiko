import * as stylex from '@stylexjs/stylex'
import { Card } from '@/components/ui/card'
import { CompareTable } from './compare-table'

const rows = [
  { key: 'referrer:hn', dimension: 'Referrer', value: 'news.ycombinator.com', selected: 248, baseline: 9 },
  { key: 'device:ios', dimension: 'Device', value: 'iOS', selected: 221, baseline: 70 },
  { key: 'country:JP', dimension: 'Country', value: 'Japan', selected: 170, baseline: 30 },
  { key: 'referrer:x', dimension: 'Referrer', value: 'x.com', selected: 31, baseline: 64 },
]

export default function CompareTablePreview() {
  return (
    <Card xstyle={styles.card}>
      <CompareTable
        caption="Thursday 12:00 to 18:00 compared with the same hours last week"
        rows={rows}
        selectedLabel="Thu 12–18"
        baselineLabel="Last week"
        highlighted={[rows[0].key]}
      />
    </Card>
  )
}

const styles = stylex.create({
  card: { padding: 0, overflow: 'hidden', maxWidth: 720 },
})
