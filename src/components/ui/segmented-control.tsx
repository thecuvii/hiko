import * as stylex from '@stylexjs/stylex'
import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import { focusRing } from '@/styles/focus-ring'
import { segmentedStyles } from './segmented-styles'

// Picks one of a few views, such as Chart or Table; pressing the current option keeps it.
export function SegmentedControl<Value extends string>({
  options,
  value,
  onValueChange,
  'aria-label': label,
  xstyle,
}: {
  options: ReadonlyArray<{ value: Value; label: string }>
  value: Value
  onValueChange: (value: Value) => void
  'aria-label': string
  xstyle?: stylex.StyleXStyles
}) {
  return (
    <ToggleGroup<Value>
      aria-label={label}
      value={[value]}
      onValueChange={([next]) => {
        if (next !== undefined) onValueChange(next)
      }}
      {...stylex.props(segmentedStyles.track, styles.group, xstyle)}
    >
      {options.map((option) => (
        <Toggle<Value>
          key={option.value}
          value={option.value}
          {...stylex.props(segmentedStyles.item, styles.item, focusRing.inside)}
        >
          {option.label}
        </Toggle>
      ))}
    </ToggleGroup>
  )
}

const styles = stylex.create({
  group: { display: 'inline-flex', width: 'fit-content' },
  item: { flexGrow: 0, height: 24, paddingInline: 10 },
})
