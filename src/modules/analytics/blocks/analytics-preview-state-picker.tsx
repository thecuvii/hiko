import * as stylex from '@stylexjs/stylex'
import { SegmentedControl } from '@/components/ui/segmented-control'

const options = [
  { value: 'full', label: 'Full' },
  { value: 'few', label: 'One row' },
  { value: 'empty', label: 'Empty' },
  { value: 'loading', label: 'Loading' },
  { value: 'error', label: 'Error' },
  { value: 'unavailable', label: 'Unavailable' },
] as const

export type AnalyticsPreviewState = (typeof options)[number]['value']

// Development-only controls wrap on narrow screens without changing the specimen card's width.
export function AnalyticsPreviewStatePicker({
  value,
  onChange,
}: {
  value: AnalyticsPreviewState
  onChange: (value: AnalyticsPreviewState) => void
}) {
  return (
    <SegmentedControl
      aria-label="Preview state"
      options={options}
      value={value}
      onValueChange={onChange}
      xstyle={styles.controls}
    />
  )
}

const styles = stylex.create({ controls: { flexWrap: 'wrap', maxWidth: '100%', boxSizing: 'border-box' } })
