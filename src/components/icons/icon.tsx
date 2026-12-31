import * as stylex from '@stylexjs/stylex'
import { useId } from 'react'
import type { ReactNode } from 'react'

// One style of an icon: an optional tint under the shapes, the shapes, details cut out of both, and
// modifiers drawn on top without the cut.
export type IconLayers = { tint?: ReactNode; shape: ReactNode; cut?: ReactNode; mark?: ReactNode }

export type IconProps = { xstyle?: stylex.StyleXStyles }

// Outline strokes at 1.5px with round ends; filled shapes keep the outline's silhouette.
const paint = {
  outline: {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  },
  filled: {
    fill: 'currentColor',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  },
} as const

const tintOpacity = { outline: 0.3, filled: 0.4 }

// The 18px icon frame. Icons pass geometry only; color comes from currentColor.
export function Icon({
  layers,
  filled = false,
  xstyle,
}: IconProps & { layers: IconLayers; filled?: boolean }) {
  const style = filled ? 'filled' : 'outline'
  const maskId = `icon-cut-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 18 18"
      aria-hidden="true"
      focusable="false"
      {...stylex.props(styles.icon, xstyle)}
    >
      {layers.cut && (
        <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={18} height={18}>
          <rect width={18} height={18} fill="white" />
          <g fill="none" stroke="black" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            {layers.cut}
          </g>
        </mask>
      )}
      <g mask={layers.cut ? `url(#${maskId})` : undefined}>
        {layers.tint && (
          <g fill="currentColor" stroke="none" opacity={tintOpacity[style]}>
            {layers.tint}
          </g>
        )}
        <g {...paint[style]}>{layers.shape}</g>
      </g>
      {layers.mark && <g {...paint.outline}>{layers.mark}</g>}
    </svg>
  )
}

const styles = stylex.create({
  icon: { display: 'block', flexShrink: 0 },
})
