import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Card } from '@/components/ui/card'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { FlowChart } from './flow-chart'

const sources = [
  { key: 'x.com', label: 'x.com', value: 820 },
  { key: 'hn', label: 'news.ycombinator.com', value: 610 },
  { key: 'direct', label: 'Unknown source', value: 330 },
  { key: 'email', label: 'Email', value: 90 },
  { key: 'other', label: 'Other (6)', value: 90 },
]
const targets = [
  { key: 'launch', label: 'go/launch', value: 1284 },
  { key: 'docs', label: 'go/docs', value: 402 },
  { key: 'jobs', label: 'go/jobs', value: 88 },
  { key: 'pricing', label: 'links.example-campaigns.com/spring-pricing', value: 54 },
  { key: 'other', label: 'Other (24)', value: 112 },
]
const routes = [
  { key: 'ios', label: 'iOS', value: 640 },
  { key: 'default', label: 'Default', value: 1300 },
]
const links = [
  { stage: 0, from: 'x.com', to: 'launch', value: 700 },
  { stage: 0, from: 'x.com', to: 'docs', value: 120 },
  { stage: 0, from: 'hn', to: 'launch', value: 380 },
  { stage: 0, from: 'hn', to: 'docs', value: 230 },
  { stage: 0, from: 'direct', to: 'launch', value: 150 },
  { stage: 0, from: 'direct', to: 'jobs', value: 88 },
  { stage: 0, from: 'direct', to: 'other', value: 92 },
  { stage: 0, from: 'email', to: 'pricing', value: 54 },
  { stage: 0, from: 'email', to: 'docs', value: 36 },
  { stage: 0, from: 'other', to: 'launch', value: 54 },
  { stage: 0, from: 'other', to: 'docs', value: 16 },
  { stage: 0, from: 'other', to: 'other', value: 20 },
]
const routeLinks = [
  { stage: 1, from: 'launch', to: 'ios', value: 500 },
  { stage: 1, from: 'launch', to: 'default', value: 784 },
  { stage: 1, from: 'docs', to: 'ios', value: 140 },
  { stage: 1, from: 'docs', to: 'default', value: 262 },
  { stage: 1, from: 'jobs', to: 'default', value: 88 },
  { stage: 1, from: 'pricing', to: 'default', value: 54 },
  { stage: 1, from: 'other', to: 'default', value: 112 },
]
const views = [
  { value: 'chart', label: 'Chart' },
  { value: 'table', label: 'Table' },
] as const

export default function FlowChartPreview() {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  return (
    <div {...stylex.props(styles.stack)}>
      <SegmentedControl aria-label="View" options={views} value={view} onValueChange={setView} />
      <Card xstyle={styles.card}>
        <FlowChart
          label="Clicks from source to link"
          unit="clicks"
          view={view}
          stages={[
            { key: 'source', label: 'Source', nodes: sources },
            { key: 'link', label: 'Link', nodes: targets, clip: 'start' },
          ]}
          links={links}
        />
      </Card>
      <Card xstyle={styles.card}>
        <FlowChart
          label="Clicks from source to link to route"
          unit="clicks"
          view={view}
          stages={[
            { key: 'source', label: 'Source', nodes: sources },
            { key: 'link', label: 'Link', nodes: targets, clip: 'start' },
            { key: 'route', label: 'Route', nodes: routes },
          ]}
          links={[...links, ...routeLinks]}
        />
      </Card>
    </div>
  )
}

const styles = stylex.create({
  stack: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16 },
  card: { width: '100%', boxSizing: 'border-box' },
})
