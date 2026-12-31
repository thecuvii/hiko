import { useState } from 'react'
import { SegmentedControl } from './segmented-control'

const views = [
  { value: 'chart', label: 'Chart' },
  { value: 'table', label: 'Table' },
] as const

export default function SegmentedControlPreview() {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  return <SegmentedControl aria-label="View" options={views} value={view} onValueChange={setView} />
}
