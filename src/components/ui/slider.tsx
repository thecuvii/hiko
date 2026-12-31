import { Slider as BaseSlider } from '@base-ui/react/slider'
import * as stylex from '@stylexjs/stylex'
import type { Ref } from 'react'
import { border, content, effect, primary, radius } from '@/styles/tokens.stylex'

// A controlled single-value range; consumers own labels and visible value readings.
export function Slider({
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  'aria-label': label,
  formatValueText,
  xstyle,
  ref,
}: {
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  'aria-label': string
  formatValueText?: (value: number) => string
  xstyle?: stylex.StyleXStyles
  ref?: Ref<HTMLDivElement>
}) {
  return (
    <BaseSlider.Root
      ref={ref}
      value={value}
      min={min}
      max={max}
      step={step}
      onValueChange={onValueChange}
      {...stylex.props(styles.root, xstyle)}
    >
      <BaseSlider.Control {...stylex.props(styles.control)}>
        <BaseSlider.Track {...stylex.props(styles.track)}>
          <BaseSlider.Indicator {...stylex.props(styles.indicator)} />
          <BaseSlider.Thumb
            getAriaLabel={() => label}
            getAriaValueText={formatValueText ? (_formatted, current) => formatValueText(current) : undefined}
            {...stylex.props(styles.thumb)}
          />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  )
}

const styles = stylex.create({
  root: { width: '100%', minWidth: 0 },
  control: { display: 'flex', alignItems: 'center', width: '100%', height: 32, touchAction: 'none' },
  track: {
    position: 'relative',
    width: '100%',
    height: 3,
    borderRadius: radius.full,
    backgroundColor: border.handle,
  },
  indicator: { borderRadius: radius.full, backgroundColor: primary.border },
  thumb: {
    width: 14,
    height: 14,
    borderRadius: radius.full,
    backgroundColor: content.primary,
    outline: { default: 'none', ':focus-within': `2px solid ${primary.border}` },
    outlineOffset: 3,
    boxShadow: effect.raised,
  },
})
