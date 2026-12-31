import * as stylex from '@stylexjs/stylex'
import { livelineMarks } from '@/components/charts/liveline-marks'
import { SeriesFill } from '@/components/charts/series-fill'
import { chart, space } from '@/styles/tokens.stylex'
import { analyticsStatLayout } from './analytics-stat-layout'
import { createLiveAnalyticsSplinePath } from './create-live-analytics-spline-path'

// Room around the plot so the stroke and the endpoint are never clipped.
const INSET = 6

// The headline's series across the card in Home Traffic's drawing: a rounded hairline over a soft fill and a
// solid zero baseline, with a small open ring on the bucket the figure answers to, the latest one unless `at`
// says otherwise.
// The scale starts at zero, so a quiet range sits on the baseline. Without values it keeps its room empty.
export function AnalyticsStatLiveline({
  values,
  at = values.length - 1,
}: {
  values: readonly number[]
  at?: number
}) {
  const peak = Math.max(1, ...values)
  const last = Math.max(1, values.length - 1)
  const points = values.map((value, index): [number, number] => [
    (index / last) * 100,
    100 - (value / peak) * 100,
  ])
  const endpoint = points[at]
  const curve = createLiveAnalyticsSplinePath(points)
  return (
    <div aria-hidden="true" {...stylex.props(styles.liveline(analyticsStatLayout.livelineHeight))}>
      {points.length > 1 && endpoint && (
        <div {...stylex.props(styles.plot)}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" {...stylex.props(styles.graphic)}>
            <path
              d="M0,100 H100"
              vectorEffect="non-scaling-stroke"
              {...stylex.props(livelineMarks.baseline)}
            />
            <SeriesFill d={`${curve} L 100 100 L 0 100 Z`} />
            <path
              d={curve}
              fill="none"
              strokeWidth={1.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              {...stylex.props(styles.curve)}
            />
          </svg>
          {/* Drawn outside the stretched plot so it stays round at any width. */}
          <span
            {...stylex.props(
              livelineMarks.openEndpoint,
              styles.endpointAt(`${endpoint[0]}%`, `${endpoint[1]}%`),
            )}
          />
        </div>
      )}
    </div>
  )
}

const styles = stylex.create({
  liveline: (height: number) => ({ position: 'relative', flexShrink: 0, height, marginTop: space.sm }),
  plot: { position: 'absolute', inset: INSET, color: chart.series },
  graphic: { display: 'block', width: '100%', height: '100%', overflow: 'visible' },
  curve: { stroke: 'currentColor' },
  endpointAt: (left: string, top: string) => ({ left, top }),
})
