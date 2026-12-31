import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Card } from '@/components/ui/card'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Text } from '@/components/ui/text'
import { BarList } from './bar-list'

const countries = [
  { key: 'JP', label: 'Japan', value: 796 },
  { key: 'US', label: 'United States', value: 427 },
  { key: 'DE', label: 'Germany', value: 175 },
  { key: 'FR', label: 'France', value: 116 },
]
const views = [
  { value: 'chart', label: 'Chart' },
  { value: 'table', label: 'Table' },
] as const

export default function BarListPreview() {
  const [active, setActive] = useState<string | null>(null)
  const [view, setView] = useState<'chart' | 'table'>('chart')
  return (
    <div {...stylex.props(styles.stack)}>
      <SegmentedControl aria-label="View" options={views} value={view} onValueChange={setView} />
      <Card xstyle={styles.card}>
        <BarList
          label="Clicks by country"
          valueLabel="Clicks"
          items={countries}
          total={1940}
          view={view}
          activeKey={active}
          onActiveKeyChange={setActive}
        />
      </Card>
      <Card xstyle={styles.card}>
        <BarList
          label="Clicks by country"
          valueLabel="Clicks"
          items={countries.slice(0, 1)}
          total={796}
          view={view}
          activeKey={active}
          onActiveKeyChange={setActive}
        />
      </Card>
      <Card xstyle={[styles.card, styles.narrow]}>
        <BarList
          label="Clicks by country with a long Other label"
          items={countries.slice(0, 2)}
          total={1940}
          otherLabel="Other countries with unreported observations and a very long label"
          view={view}
        />
      </Card>
      <Card xstyle={styles.card}>
        <BarList label="Clicks by country" items={[]} total={0} empty={<Text>No clicks in 7 days</Text>} />
      </Card>
      <Card xstyle={styles.card}>
        <BarList label="Clicks by country" items={[]} total={0} loading />
      </Card>
    </div>
  )
}

const styles = stylex.create({
  stack: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16 },
  card: { width: 420, boxSizing: 'border-box' },
  narrow: { width: 280, maxWidth: '100%' },
})
