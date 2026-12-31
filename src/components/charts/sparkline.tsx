import * as stylex from '@stylexjs/stylex'
import { chart, content } from '@/styles/tokens.stylex'
import { smoothPath } from './smooth-path'
import { livelineMarks } from './liveline-marks'
import { SeriesFill } from './series-fill'

const HEIGHT = 30
// The line keeps a margin so its stroke and the end ring are never clipped.
const INSET = 3
// The drawn height in pixels.
const BOX = 20

// A small trend line for a row in Home Traffic's drawing: a smooth hairline over a soft fill, ending in a small
// open ring on the latest value. The scale starts at zero, so a quiet day sits on the baseline and one busy day
// reads as a single peak. Live series pulse their ring, the way a live reading does. The label carries what it
// shows for assistive technology. All-zero series draw a flat baseline. On a baseline, its box stops at its zero
// line, so the line sits on the text it is aligned with; the stroke and ring overhang.
export function Sparkline({
  values,
  label,
  live = false,
  tone = 'default',
  max: scale,
  baseline = false,
  xstyle,
}: {
  values: readonly number[]
  // A top shared with other sparklines, so a quiet series stays low beside a busy one.
  max?: number
  label: string
  live?: boolean
  tone?: 'default' | 'muted'
  baseline?: boolean
  xstyle?: stylex.StyleXStyles
}) {
  // A single value draws as a level line.
  const series = values.length === 1 ? [values[0], values[0]] : values
  const max = Math.max(1, scale ?? 0, ...series)
  const last = Math.max(1, series.length - 1)
  const points = series.map(
    (value, index) => [(index / last) * 100, HEIGHT - INSET - (value / max) * (HEIGHT - INSET * 2)] as const,
  )
  const line = smoothPath(points)
  const end = points.at(-1)
  return (
    <span
      role="img"
      aria-label={label}
      {...stylex.props(styles.sparkline, baseline && styles.baseline, tones[tone], xstyle)}
    >
      {series.length > 1 && (
        <svg
          viewBox={`0 0 100 ${HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          {...stylex.props(styles.plot)}
        >
          <SeriesFill d={`${line} L100,${HEIGHT} L0,${HEIGHT} Z`} />
          <path d={line} vectorEffect="non-scaling-stroke" {...stylex.props(styles.line)} />
        </svg>
      )}
      {/* Drawn outside the stretched plot so it stays round at any width. */}
      {end && series.length > 1 && (
        <span
          aria-hidden="true"
          {...stylex.props(
            livelineMarks.openEndpoint,
            live && styles.live,
            styles.at(`${end[0]}%`, `${(end[1] / HEIGHT) * 100}%`),
          )}
        />
      )}
    </span>
  )
}

const pulse = stylex.keyframes({
  '0%': { boxShadow: '0 0 0 0 color-mix(in oklch, currentColor 45%, transparent)' },
  '100%': { boxShadow: '0 0 0 8px color-mix(in oklch, currentColor 0%, transparent)' },
})

const styles = stylex.create({
  sparkline: {
    position: 'relative',
    display: 'block',
    flexShrink: 0,
    width: 72,
    height: BOX,
  },
  baseline: { marginBottom: -(INSET / HEIGHT) * BOX },
  plot: { display: 'block', width: '100%', height: '100%', overflow: 'visible' },
  line: {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  },
  // The pulse stops under reduced motion.
  live: {
    animationName: { default: pulse, '@media (prefers-reduced-motion: reduce)': 'none' },
    animationDuration: '2s',
    animationTimingFunction: 'ease-out',
    animationIterationCount: 'infinite',
  },
  at: (left: string, top: string) => ({ left, top }),
})

const tones = stylex.create({
  default: { color: chart.series },
  muted: { color: content.tertiary },
})
