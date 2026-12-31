import * as stylex from '@stylexjs/stylex'
import { useState } from 'react'
import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { Popover } from '@/components/ui/popover'
import { PopoverContent } from '@/components/ui/popover-content'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Slider } from '@/components/ui/slider'
import { notify } from '@/components/ui/notify'
import { content, space } from '@/styles/tokens.stylex'
import type { LiveAnalyticsMapAppearance } from './live-analytics-map-appearance'
import { liveAnalyticsWidgetStyles } from './live-analytics-widget.stylex'

type Scenario = 'snapshot' | 'recent' | 'older' | 'volume' | 'focus' | 'edges'
type Appearance = Required<LiveAnalyticsMapAppearance>

const scenarios: ReadonlyArray<{ value: Scenario; label: string }> = [
  { value: 'snapshot', label: 'Snapshot' },
  { value: 'recent', label: 'Recent' },
  { value: 'older', label: 'Older' },
  { value: 'volume', label: 'Volume' },
  { value: 'focus', label: 'Country focus' },
  { value: 'edges', label: 'Edges' },
]
const descriptions: Record<Scenario, string> = {
  snapshot: 'The quiet three-click demo, with current appearance settings.',
  recent: 'One fictional location with a click 20 seconds before the snapshot.',
  older: 'One fictional location with a click 20 minutes before the snapshot.',
  volume: 'Weighted fictional observations produce 1, 9 and 36 estimated clicks, from recent to older.',
  focus: 'United States selected; other fictional locations dim. Map clicks change focus.',
  edges: 'Fictional locations near the northern edge, date line and southern edge.',
}
const controls: ReadonlyArray<{
  key: keyof Appearance
  label: string
  min: number
  max: number
  step: number
  unit: string
}> = [
  { key: 'coreSize', label: 'Core size', min: 1, max: 6, step: 0.5, unit: 'px' },
  { key: 'haloStrength', label: 'Halo strength', min: 0, max: 2, step: 0.1, unit: '×' },
  { key: 'haloRadius', label: 'Halo radius', min: 0.25, max: 2.5, step: 0.25, unit: '×' },
  { key: 'markerScale', label: 'Marker scale', min: 0.5, max: 2, step: 0.1, unit: '×' },
]
const valueLabel = (value: number, unit: string) => `${Number(value.toFixed(2))}${unit}`

// Development preview only: every preset is a complete static fictional snapshot.
export function LiveAnalyticsIndicatorDebug({
  scenario,
  onScenarioChange,
  appearance,
  onAppearanceChange,
  onReset,
  portalContainer,
}: {
  scenario: Scenario
  onScenarioChange: (scenario: Scenario) => void
  appearance: Appearance
  onAppearanceChange: (appearance: Appearance) => void
  onReset: () => void
  portalContainer?: ComponentProps<typeof PopoverContent>['container']
}) {
  const [copiedSettings, setCopiedSettings] = useState<string | null>(null)
  const settings = JSON.stringify(appearance, null, 2)
  const copySettings = async () => {
    try {
      await navigator.clipboard.writeText(settings)
      setCopiedSettings(settings)
    } catch {
      notify('Could not copy settings. Try again from this browser window.', 'error')
    }
  }
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" />}>Indicators</PopoverTrigger>
      <PopoverContent
        container={portalContainer}
        align="end"
        aria-label="Indicator preview controls"
        xstyle={[liveAnalyticsWidgetStyles.surface, styles.panel]}
      >
        <div {...stylex.props(styles.heading)}>
          <h2 {...stylex.props(styles.title, liveAnalyticsWidgetStyles.primaryText)}>Indicator preview</h2>
          <span {...stylex.props(styles.dev, liveAnalyticsWidgetStyles.mutedText)}>Development only</span>
        </div>
        <SegmentedControl
          aria-label="Fictional indicator scenario"
          options={scenarios}
          value={scenario}
          onValueChange={onScenarioChange}
          xstyle={styles.scenarios}
        />
        <p {...stylex.props(styles.note, liveAnalyticsWidgetStyles.secondaryText)}>
          {descriptions[scenario]}
        </p>
        <div {...stylex.props(styles.controls)}>
          {controls.map((control) => (
            <div key={control.key} {...stylex.props(styles.slider)}>
              <div {...stylex.props(styles.reading)}>
                <span>{control.label}</span>
                <output {...stylex.props(styles.value)}>
                  {valueLabel(appearance[control.key], control.unit)}
                </output>
              </div>
              <Slider
                aria-label={control.label}
                value={appearance[control.key]}
                min={control.min}
                max={control.max}
                step={control.step}
                onValueChange={(value) => onAppearanceChange({ ...appearance, [control.key]: value })}
                formatValueText={(value) => valueLabel(value, control.unit)}
              />
            </div>
          ))}
        </div>
        <div {...stylex.props(styles.footer)}>
          <p {...stylex.props(styles.note, liveAnalyticsWidgetStyles.mutedText)}>
            Complete fictional snapshots. No automatic updates. Reset restores the quiet preview.
          </p>
          <div {...stylex.props(styles.actions)}>
            <Button size="sm" onClick={onReset} xstyle={liveAnalyticsWidgetStyles.control}>
              Reset
            </Button>
            <Button size="sm" onClick={() => void copySettings()} xstyle={liveAnalyticsWidgetStyles.control}>
              {copiedSettings === settings ? 'Copied' : 'Copy settings'}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

const styles = stylex.create({
  panel: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.md,
    width: 'min(360px, calc(100vw - 32px))',
    maxHeight: 'min(540px, calc(100dvh - 100px))',
    overflowY: 'auto',
    boxSizing: 'border-box',
    padding: 16,
  },
  heading: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: space.sm },
  title: { margin: 0, fontSize: 14, fontWeight: 600, lineHeight: 1.4 },
  dev: { fontSize: 11, whiteSpace: 'nowrap' },
  scenarios: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', width: '100%' },
  note: { margin: 0, fontSize: 12, lineHeight: 1.5 },
  controls: { display: 'flex', flexDirection: 'column', gap: space.sm },
  slider: { width: '100%', minWidth: 0 },
  reading: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', fontSize: 12 },
  value: { fontVariantNumeric: 'tabular-nums', color: content.secondary },
  footer: { display: 'flex', flexDirection: 'column', gap: space.md },
  actions: { display: 'flex', flexWrap: 'wrap', gap: space.sm },
})
