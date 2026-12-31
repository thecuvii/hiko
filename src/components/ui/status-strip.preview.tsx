import * as stylex from '@stylexjs/stylex'
import { useState } from 'react'
import { SegmentedControl } from './segmented-control'
import { StatusStrip } from './status-strip'

const failedDays = new Set([19, 20, 26])
const days = Array.from({ length: 30 }, (_, index) => ({
  key: String(index),
  status: index < 4 ? ('none' as const) : failedDays.has(index) ? ('failed' as const) : ('ok' as const),
  label: `Day ${index + 1}`,
  detail: index < 4 ? undefined : failedDays.has(index) ? '3 of 24 checks failed' : '24 checks',
}))
const quiet = days.map((day) => ({ ...day, status: 'none' as const, detail: undefined }))
const views = [
  { value: 'chart', label: 'Strip' },
  { value: 'table', label: 'Table' },
] as const

// Thirty days of checks with a few failures, then a strip with nothing to report yet.
export default function StatusStripPreview() {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  return (
    <div {...stylex.props(styles.stack)}>
      <SegmentedControl aria-label="View" options={views} value={view} onValueChange={setView} />
      <StatusStrip label="Checks, last 30 days" segments={days} view={view} />
      <StatusStrip label="Checks, last 30 days" segments={quiet} view={view} />
    </div>
  )
}

const styles = stylex.create({
  stack: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16, maxWidth: 480 },
})
