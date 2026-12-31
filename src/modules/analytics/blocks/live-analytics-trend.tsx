import { useMemo, useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { AnalyticsIcon } from '@/components/icons/analytics-icon'
import { pluralize } from '@/components/ui/pluralize'
import { Skeleton } from '@/components/ui/skeleton'
import { focusRing } from '@/styles/focus-ring'
import { visuallyHidden } from '@/styles/visually-hidden'
import { font, live, radius, space, text } from '@/styles/tokens.stylex'
import type { LiveAnalyticsResult } from '@/modules/analytics/live-analytics-result'
import { LiveAnalyticsLabel } from './live-analytics-label'
import { formatLiveAnalyticsTime } from './format-live-analytics-time'
import { liveAnalyticsWidgetStyles } from './live-analytics-widget.stylex'
import { createLiveAnalyticsSplinePath } from './create-live-analytics-spline-path'

const PLOT_PADDING = { top: 12, right: 58, bottom: 12, left: 6 }
const roomy = '@media (min-width: 1100px) and (min-height: 760px)'
type Mode = 'history' | 'recent'

function plotY(value: number, peak: number) {
  return (1 - value / Math.max(1, peak)) * 100
}

function timestampPosition(at: number, start: number, end: number) {
  return (at - start) / Math.max(1, end - start)
}

function bucketTitle(minutes: number) {
  if (minutes === 1) return 'Clicks per minute'
  if (minutes < 60) return `Clicks per ${minutes} minutes`
  if (minutes === 60) return 'Clicks per hour'
  if (minutes < 1440) return `Clicks per ${minutes / 60} hours`
  return 'Clicks per day'
}

// The cumulative and five-minute views each use their own fixed snapshot bounds and bucket size.
function createHistory(data: LiveAnalyticsResult, mode: Mode) {
  const recent = mode === 'recent'
  const series = recent ? data.recentSeries : data.series
  const windowStart = recent ? data.window.end - 5 * 60_000 : data.window.start
  const windowEnd = data.window.end
  const bucketMinutes = recent ? 1 : data.bucketMinutes
  const bucketSize = bucketMinutes * 60_000
  const date = !recent && data.window.minutes >= 1440 ? true : undefined
  const format = (at: number) => formatLiveAnalyticsTime(at, { date, referenceAt: windowEnd })
  const readings = series.map((item) => {
    const start = Math.max(windowStart, item.at)
    const end = Math.min(windowEnd, item.at + bucketSize)
    const partial = item.at < windowStart || item.at + bucketSize > windowEnd
    return (
      `${format(start)} to ${format(end)} UTC · ${pluralize(item.clicks, 'click')}` +
      `${partial ? ' · Partial bucket' : ''}${data.sampled ? ' · Estimated' : ''}`
    )
  })
  return {
    series,
    readings,
    shortReadings: series.map((item) => {
      const partial = item.at < windowStart || item.at + bucketSize > windowEnd
      return `${format(Math.max(windowStart, item.at))} · ${pluralize(item.clicks, 'click')}${partial ? ' · Partial' : ''}${data.sampled ? ' · Estimated' : ''}`
    }),
    title: bucketTitle(bucketMinutes),
    peak: Math.max(0, ...series.map((item) => item.clicks)),
    last: series.length - 1,
    start: format(windowStart),
    end: format(windowEnd),
    windowStart,
    windowEnd,
    // Independent projections can observe different ingestion states; any positive bucket means activity.
    noClicks:
      (recent ? data.totals.clicksLast5Minutes : data.totals.clicks) === 0 &&
      series.every((item) => item.clicks === 0),
    empty: recent ? 'No clicks in the last 5 minutes' : 'No clicks in this period',
    latestReading:
      data.latestEventAt === null
        ? 'No observed click time'
        : `Last observed ${formatLiveAnalyticsTime(data.latestEventAt, { date: true, referenceAt: windowEnd })} UTC`,
  }
}

type TrendHistoryData = ReturnType<typeof createHistory>

function TrendPlot({ history, recent }: { history: TrendHistoryData; recent: boolean }) {
  if (history.series.length === 0) return null
  const points = history.series.map((item): [number, number] => [
    timestampPosition(Math.max(item.at, history.windowStart), history.windowStart, history.windowEnd) * 100,
    plotY(item.clicks, history.peak),
  ])
  const endpointY = points.at(-1)![1]
  points.push([100, endpointY])
  return (
    <div
      aria-hidden="true"
      data-live-chart={recent ? 'recent' : 'history'}
      data-live-chart-time-range={`${history.windowStart / 1000},${history.windowEnd / 1000}`}
      data-live-chart-value-range={`0,${Math.max(1, history.peak)}`}
      data-live-chart-buckets={history.series.length}
      data-live-chart-renderer="svg"
      data-live-chart-animate="false"
      {...stylex.props(styles.plotLayer, styles.historyColor, recent && styles.recentColor)}
    >
      <div {...stylex.props(styles.plot)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" {...stylex.props(styles.graphic)}>
          <line
            x1={0}
            x2={100}
            y1={100}
            y2={100}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            strokeDasharray="4 4"
            {...stylex.props(styles.zeroStroke)}
          />
          <path
            d={createLiveAnalyticsSplinePath(points)}
            fill="none"
            strokeWidth={1.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            {...stylex.props(styles.curve)}
          />
        </svg>
        <span data-live-chart-endpoint {...stylex.props(styles.endpoint, styles.endpointAt(`${endpointY}%`))}>
          <span {...stylex.props(styles.endpointCore)} />
        </span>
      </div>
    </div>
  )
}

export function LiveAnalyticsTrend({
  data,
  unavailable,
  mode = 'history',
  fill = false,
}: {
  data?: LiveAnalyticsResult
  unavailable?: boolean
  mode?: Mode
  fill?: boolean
}) {
  if (unavailable || data?.available === false) return <TrendState unavailable mode={mode} fill={fill} />
  if (!data) return <TrendState mode={mode} fill={fill} />
  return <TrendHistory data={data} mode={mode} fill={fill} />
}

function TrendState({
  unavailable = false,
  mode,
  fill,
}: {
  unavailable?: boolean
  mode: Mode
  fill: boolean
}) {
  const recent = mode === 'recent'
  return (
    <section
      aria-label={recent ? 'Recent clicks per minute' : 'Clicks over the selected period'}
      {...stylex.props(styles.root, fill && styles.fillRoot)}
    >
      {!recent && <LiveAnalyticsLabel icon={<AnalyticsIcon />}>Clicks over time</LiveAnalyticsLabel>}
      {unavailable ? (
        <div
          {...stylex.props(
            styles.state,
            recent && styles.recentState,
            fill && styles.fillChart,
            liveAnalyticsWidgetStyles.secondaryText,
          )}
          role="status"
        >
          <span {...stylex.props(styles.dash, liveAnalyticsWidgetStyles.mutedText)}>—</span>
          <span>Activity unavailable</span>
        </div>
      ) : (
        <div
          {...stylex.props(styles.placeholder, recent && styles.recentPlaceholder, fill && styles.fillChart)}
        >
          <Skeleton shape="block" height="100%" />
        </div>
      )}
      <div aria-hidden="true" {...stylex.props(styles.caption, styles.axis)} />
    </section>
  )
}

function pointerIndex(element: HTMLElement, clientX: number, history: TrendHistoryData) {
  const box = element.getBoundingClientRect()
  const width = Math.max(1, box.width - PLOT_PADDING.left - PLOT_PADDING.right)
  const ratio = Math.max(0, Math.min(1, (clientX - box.left - PLOT_PADDING.left) / width))
  const at = history.windowStart + ratio * (history.windowEnd - history.windowStart)
  return history.series.reduce(
    (nearest, item, index, items) =>
      Math.abs(Math.max(item.at, history.windowStart) - at) <
      Math.abs(Math.max(items[nearest]!.at, history.windowStart) - at)
        ? index
        : nearest,
    0,
  )
}

function keyboardIndex(key: string, current: number, last: number) {
  const movements: Record<string, number> = {
    ArrowLeft: current - 1,
    ArrowRight: current + 1,
    Home: 0,
    End: last,
  }
  const next = movements[key]
  return next === undefined ? undefined : Math.max(0, Math.min(last, next))
}

function selectedReading(history: TrendHistoryData, active: number | null) {
  const index = active === null ? history.last : Math.min(history.last, active)
  const reading =
    active === null
      ? history.noClicks
        ? ''
        : history.latestReading
      : (history.readings[index] ?? 'No buckets in this period')
  return { index, reading }
}

function TrendScale({
  history,
  recent,
  sampled,
}: {
  history: TrendHistoryData
  recent: boolean
  sampled: boolean
}) {
  return (
    <>
      <div aria-hidden="true" {...stylex.props(styles.scale, liveAnalyticsWidgetStyles.secondaryText)}>
        {history.peak > 0 && (
          <span {...stylex.props(styles.scaleLabel, styles.scaleAt('0%'))}>
            {sampled && '≈'}
            {pluralize(history.peak, 'click')}
          </span>
        )}
        <span {...stylex.props(styles.scaleLabel, styles.scaleAt('100%'))}>0</span>
      </div>
      {history.noClicks && (
        <span
          {...stylex.props(
            styles.empty,
            recent && styles.recentEmpty,
            liveAnalyticsWidgetStyles.secondaryText,
          )}
        >
          {history.empty}
        </span>
      )}
    </>
  )
}

function TrendMarker({
  history,
  active,
  index,
}: {
  history: TrendHistoryData
  active: number | null
  index: number
}) {
  if (active === null || history.series.length === 0) return null
  const markerPosition = Math.max(
    0,
    Math.min(
      1,
      timestampPosition(
        history.series[index]?.at ?? history.windowStart,
        history.windowStart,
        history.windowEnd,
      ),
    ),
  )
  return (
    <span
      aria-hidden="true"
      {...stylex.props(
        styles.marker,
        styles.markerAt(
          `calc(${PLOT_PADDING.left}px + ${markerPosition} * (100% - ${PLOT_PADDING.left + PLOT_PADDING.right}px))`,
        ),
      )}
    />
  )
}

function TrendAxis({
  history,
  recent,
  active,
  index,
  reading,
  fill,
}: {
  history: TrendHistoryData
  recent: boolean
  active: number | null
  index: number
  reading: string
  fill: boolean
}) {
  return (
    <>
      <figcaption
        {...stylex.props(
          styles.caption,
          styles.axis,
          fill && styles.fillAxis,
          liveAnalyticsWidgetStyles.mutedText,
        )}
      >
        {recent && active !== null ? (
          <span title={reading} {...stylex.props(styles.recentReading)}>
            {history.shortReadings[index]}
          </span>
        ) : (
          <>
            <span {...stylex.props(styles.time)}>{history.start}</span>
            <span {...stylex.props(styles.time)}>{history.end} UTC</span>
          </>
        )}
      </figcaption>
      <span role="status" {...stylex.props(visuallyHidden.root)}>
        {active === null ? '' : reading}
      </span>
    </>
  )
}

function TrendHistory({ data, mode, fill }: { data: LiveAnalyticsResult; mode: Mode; fill: boolean }) {
  const [active, setActive] = useState<number | null>(null)
  const recent = mode === 'recent'
  const history = useMemo(() => createHistory(data, mode), [data, mode])
  const { index, reading } = selectedReading(history, active)
  return (
    <section
      aria-label={recent ? 'Clicks per minute in the last 5 minutes' : history.title}
      {...stylex.props(styles.root, fill && styles.fillRoot)}
    >
      {!recent && (
        <div {...stylex.props(styles.heading)}>
          <LiveAnalyticsLabel icon={<AnalyticsIcon />}>{history.title}</LiveAnalyticsLabel>
          <span
            title={reading || undefined}
            {...stylex.props(styles.caption, styles.reading, liveAnalyticsWidgetStyles.secondaryText)}
          >
            {reading}
          </span>
        </div>
      )}
      <figure {...stylex.props(styles.figure, fill && styles.fillFigure)}>
        <div {...stylex.props(styles.chart, recent && styles.recentChart, fill && styles.fillChart)}>
          <TrendPlot history={history} recent={recent} />
          <TrendScale history={history} recent={recent} sampled={data.sampled} />
          <div
            role="group"
            tabIndex={0}
            title={reading || history.empty}
            aria-label={`${history.title}${recent ? ' in the last 5 minutes' : ''}. Use the left and right arrow keys to read each bucket.`}
            onPointerMove={(event) => setActive(pointerIndex(event.currentTarget, event.clientX, history))}
            onPointerDown={(event) => setActive(pointerIndex(event.currentTarget, event.clientX, history))}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive((current) => current ?? history.last)}
            onBlur={() => setActive(null)}
            onKeyDown={(event) => {
              const next = keyboardIndex(event.key, index, history.last)
              if (next === undefined) return
              event.preventDefault()
              setActive(next)
            }}
            {...stylex.props(styles.scrub, focusRing.inside)}
          >
            <TrendMarker history={history} active={active} index={index} />
          </div>
        </div>
        <TrendAxis
          history={history}
          recent={recent}
          active={active}
          index={index}
          reading={reading}
          fill={fill}
        />
      </figure>
    </section>
  )
}

const styles = stylex.create({
  root: { display: 'flex', flexDirection: 'column', gap: space.sm, minWidth: 0, width: '100%' },
  fillRoot: { flex: { default: '0 0 auto', [roomy]: '1 1 auto' }, minHeight: 0 },
  heading: { display: 'flex', flexDirection: 'column', gap: 2 },
  caption: { fontFamily: 'inherit', fontSize: 11, lineHeight: '16px', fontVariantNumeric: 'tabular-nums' },
  reading: { minWidth: 0, height: 16, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  time: { fontFamily: font.mono, fontSize: 10, whiteSpace: 'nowrap' },
  recentReading: { minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  figure: { margin: 0, minWidth: 0 },
  fillFigure: {
    display: 'flex',
    flexDirection: 'column',
    flex: { default: '0 0 auto', [roomy]: '1 1 0' },
    minHeight: 0,
  },
  chart: { position: 'relative', height: 104, borderRadius: radius.xs, overflow: 'hidden' },
  recentChart: { height: 48 },
  fillChart: {
    height: { default: 104, [roomy]: 'auto' },
    minHeight: { default: 0, [roomy]: 40 },
    flex: { default: '0 0 auto', [roomy]: '1 1 0' },
  },
  placeholder: { height: 104 },
  recentPlaceholder: { height: 48 },
  plot: {
    position: 'absolute',
    top: PLOT_PADDING.top,
    right: PLOT_PADDING.right,
    bottom: PLOT_PADDING.bottom,
    left: PLOT_PADDING.left,
  },
  plotLayer: { position: 'absolute', inset: 0 },
  graphic: { display: 'block', width: '100%', height: '100%', overflow: 'visible' },
  zeroStroke: {
    stroke: { default: live.zeroStroke, '@media (forced-colors: active)': 'CanvasText' },
  },
  // Keep Liveline's accepted snapshot inks shared by the curve and endpoint.
  historyColor: {
    color: { default: live.historySeries, '@media (forced-colors: active)': 'CanvasText' },
  },
  recentColor: { color: { default: live.recentSeries, '@media (forced-colors: active)': 'CanvasText' } },
  curve: { stroke: 'currentColor' },
  // Fixed pixel circles keep the endpoint material circular when the SVG stretches.
  endpoint: {
    position: 'absolute',
    right: 0,
    width: 13,
    height: 13,
    borderRadius: '50%',
    transform: 'translate(50%, -50%)',
    backgroundColor: { default: live.endpointFill, '@media (forced-colors: active)': 'Canvas' },
    boxShadow: { default: live.endpointShadow, '@media (forced-colors: active)': 'none' },
    pointerEvents: 'none',
  },
  endpointAt: (value: string) => ({ top: value }),
  endpointCore: {
    position: 'absolute',
    inset: 3,
    borderRadius: '50%',
    backgroundColor: { default: 'currentColor', '@media (forced-colors: active)': 'CanvasText' },
  },
  scale: {
    position: 'absolute',
    top: PLOT_PADDING.top,
    right: 0,
    bottom: PLOT_PADDING.bottom,
    width: PLOT_PADDING.right - 6,
    pointerEvents: 'none',
    fontSize: 10,
    lineHeight: 1.2,
  },
  scaleLabel: {
    position: 'absolute',
    right: 0,
    transform: 'translateY(-50%)',
    textAlign: 'right',
    fontVariantNumeric: 'tabular-nums',
  },
  scaleAt: (value: string) => ({ top: value }),
  empty: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: text.sm,
    pointerEvents: 'none',
  },
  recentEmpty: { justifyContent: 'flex-start', fontSize: 11 },
  scrub: { position: 'absolute', inset: 0, touchAction: 'pan-y', borderRadius: radius.xs },
  marker: {
    position: 'absolute',
    top: PLOT_PADDING.top,
    bottom: PLOT_PADDING.bottom,
    width: 1,
    backgroundColor: live.scrubber,
    pointerEvents: 'none',
  },
  markerAt: (value: string) => ({ left: value }),
  state: {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    height: 104,
    fontSize: text.sm,
  },
  recentState: { height: 48, fontSize: 11 },
  dash: { fontSize: text.lg },
  axis: { display: 'flex', justifyContent: 'space-between', gap: space.sm, marginTop: 4, minHeight: 16 },
  fillAxis: { paddingRight: { default: 0, [roomy]: 12 } },
})
