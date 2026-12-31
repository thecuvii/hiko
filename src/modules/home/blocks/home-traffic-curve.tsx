import * as stylex from '@stylexjs/stylex'
import { useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useReducedMotion } from 'motion/react'
import { dashboardTiers } from '@/components/layout/dashboard-tiers.stylex'
import { formatNumber } from '@/components/ui/format-number'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { focusRing } from '@/styles/focus-ring'
import { background, border, chart, content, radius, space, text } from '@/styles/tokens.stylex'
import type { AnalyticsBucket } from '@/modules/analytics/analytics.schema'
import { smoothPath } from '@/components/charts/smooth-path'
import { smoothPathValue } from '@/components/charts/smooth-path-value'
import { hourLabel } from '@/modules/home/hour-label'
import { capitalize } from '@/components/ui/capitalize'
import { niceStep } from '@/components/charts/nice-step'
import { tickRank } from '@/components/charts/tick-rank'
import { CHART_GUTTER, chartFrame } from '@/components/charts/chart-frame'
import { chartDrawing } from '@/components/charts/chart-drawing'
import { ChartReadingRule } from '@/components/charts/chart-reading-rule'
import { ChartReadingCard, type ChartReadingRow } from '@/components/charts/chart-reading-card'

type HomeTrafficCurvePoint = {
  key: string
  // The bucket as a reading names it.
  label: string
  visits: number
  // Clicks at the same offset into the span before; null when that span is not retained.
  previous: number | null
}

type HomeTrafficCurveTick = {
  key: string
  // Where the label is centered, in buckets from the start of the span.
  at: number
  label: string
  current?: boolean
}

// What the plot shows: a stretch of the span in buckets, and the value of its top gridline above zero.
type Frame = { start: number; finish: number; high: number; step: number }

// How fast the shown frame closes on the one asked for, in milliseconds; wheel streams ease rather than step.
const EASE = 90

// Clicks in each bucket across the span, in a vivid line over a fill that fades from it. The bucket still
// running swaps the gradient fill for diagonal hatching and ends in a haloed open ring so a bucket half
// through never reads as a drop. A rule and a dot on the line follow the pointer, and arrow keys glide them
// between buckets; a card beside the rule reads the nearest bucket's clicks and, while the span before is
// retained, the clicks at the same point in it. Pinching or Command with the wheel zooms around the pointer,
// and the gridlines follow what is in view; zoomed in, dragging or a sideways swipe pans, and double-clicking
// or 0 shows the whole span again.
export function HomeTrafficCurve({
  points,
  ticks,
  bucket,
  previousLabel,
  leader,
}: {
  points: readonly HomeTrafficCurvePoint[]
  ticks: readonly HomeTrafficCurveTick[]
  bucket: AnalyticsBucket
  previousLabel: string
  // The link that drew the most clicks, and its share of them, such as "13%".
  leader?: { label: string; share: string }
}) {
  // The line in buckets and clicks, kept while the view and the reading move across it. Each bucket's clicks sit
  // over its middle, where a reading rests; the last bucket is the one still running.
  const series = useMemo(() => {
    const count = points.length
    const current = points.map((point, index): [number, number] => [index + 0.5, point.visits])
    const stops = points.map((_, index) => ({
      at: index + 0.5,
      kind: index === count - 1 ? ('now' as const) : ('end' as const),
      index,
    }))
    return {
      count,
      current,
      // A span before that is not retained, or had nothing in it, has nothing to read.
      compared: points.every((point) => point.previous !== null) && points.some((point) => point.previous),
      stops,
    }
  }, [points])
  const { count, current, compared, stops } = series
  const end = count
  // The frame for a stretch, its gridlines at round steps up to the busiest bucket there or beside it.
  const frameOf = (start: number, finish: number): Frame => {
    const peak = Math.max(
      1,
      ...current.filter(([at]) => at > start - 1 && at < finish + 1).map(([, value]) => value),
    )
    const step = niceStep(peak)
    return { start, finish, high: Math.max(step, Math.ceil(peak / step) * step), step }
  }
  const whole = frameOf(0, end)
  // Zooming eases the shown frame toward the asked one; both reset with the span.
  const key = `${points[0]?.key}:${count}`
  type View = { key: string; shown: Frame; goal: Frame }
  const [view, setView] = useState<View | null>(null)
  // The view as handlers and the easing loop see it, ahead of the next render.
  const live = useRef<View | null>(null)
  const easing = useRef(0)
  const still = useReducedMotion() === true
  const frame = view?.key === key ? view.shown : whole
  const target = view?.key === key ? view.goal : whole
  const zoomed = target.start > 0 || target.finish < end
  const now = () => (live.current?.key === key ? live.current : { key, shown: whole, goal: whole })
  const { start, finish, high } = frame
  const x = (at: number) => ((at - start) / (finish - start)) * 100
  const y = (value: number) => 100 - (value / high) * 100

  // The narrowest stretch worth showing: a few hours, or two days.
  const narrowest = Math.min(end, bucket === 'hour' ? 3 : 2)
  const fit = (from: number, width: number) => {
    const span = Math.min(end, Math.max(narrowest, width))
    const left = Math.min(end - span, Math.max(0, from))
    return frameOf(left, left + span)
  }
  const ease = () => {
    if (easing.current) return
    let last = performance.now()
    const step = (time: number) => {
      const { shown: from, goal: to } = now()
      const share = 1 - Math.exp(-(time - last) / EASE)
      last = time
      const near = (a: number, b: number, scale: number) => Math.abs(a - b) <= scale * 0.0005
      const settled =
        near(from.start, to.start, end) &&
        near(from.finish, to.finish, end) &&
        near(from.high, to.high, to.high)
      const mix = (a: number, b: number) => (settled ? b : a + (b - a) * share)
      live.current = {
        key,
        goal: to,
        shown: {
          start: mix(from.start, to.start),
          finish: mix(from.finish, to.finish),
          high: mix(from.high, to.high),
          step: to.step,
        },
      }
      setView(live.current)
      easing.current = settled ? 0 : requestAnimationFrame(step)
    }
    easing.current = requestAnimationFrame(step)
  }
  // Eases to a frame, or puts it in place at once while dragging or when motion is reduced.
  const show = (next: Frame, instant = false) => {
    const settle = instant || still
    live.current = { key, goal: next, shown: settle ? next : now().shown }
    setView(live.current)
    if (!settle) ease()
  }
  const zoom = (factor: number, anchor: number) => {
    const { goal: asked } = now()
    const width = asked.finish - asked.start
    const at = asked.start + anchor * width
    show(fit(at - anchor * width * factor, width * factor))
  }
  // Wheel events the plot handles are cancelled and kept from outer scrollers and canvases, which React's passive
  // listener cannot do.
  const listen = (element: HTMLDivElement | null) => {
    if (!element) return
    const onWheel = (event: WheelEvent) => {
      const box = element.getBoundingClientRect()
      const width = Math.max(1, box.width - CHART_GUTTER)
      const unit = event.deltaMode === 1 ? 16 : 1
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault()
        event.stopPropagation()
        const anchor = Math.min(1, Math.max(0, (event.clientX - box.left - CHART_GUTTER) / width))
        zoom(Math.exp(Math.min(50, Math.max(-50, event.deltaY * unit)) * 0.01), anchor)
      } else if (zoomed && Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        event.preventDefault()
        event.stopPropagation()
        const { goal: asked } = now()
        const span = asked.finish - asked.start
        show(fit(asked.start + ((event.deltaX * unit) / width) * span, span))
      }
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }

  const fill = useId()
  const completedClip = useId()
  const hatchClip = useId()
  // Where the pointer is across the plot, from 0 to 1; null while the keyboard reads.
  const [hover, setHover] = useState<number | null>(null)
  const [keyed, setKeyed] = useState<number | null>(null)
  const [drag, setDrag] = useState<{ x: number; start: number } | null>(null)
  const [announce, setAnnounce] = useState(false)
  const nearest = (at: number) =>
    stops.reduce(
      (best, stop, index) => (Math.abs(stop.at - at) < Math.abs(stops[best].at - at) ? index : best),
      0,
    )
  const hoverAt = hover === null ? null : start + hover * (finish - start)
  const active = hoverAt === null ? keyed : nearest(hoverAt)
  const across = (element: HTMLElement, clientX: number) => {
    const box = element.getBoundingClientRect()
    return Math.min(
      1,
      Math.max(0, (clientX - box.left - CHART_GUTTER) / Math.max(1, box.width - CHART_GUTTER)),
    )
  }
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!zoomed || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({ x: event.clientX, start: frame.start })
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    setAnnounce(false)
    const width = Math.max(1, event.currentTarget.getBoundingClientRect().width - CHART_GUTTER)
    setHover(across(event.currentTarget, event.clientX))
    if (!drag) return
    const span = finish - start
    show(fit(drag.start - ((event.clientX - drag.x) / width) * span, span), true)
  }
  const leave = () => {
    if (drag) return
    setHover(null)
    setKeyed(null)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const zooms: Record<string, () => void> = {
      '+': () => zoom(1 / 1.5, 0.5),
      '=': () => zoom(1 / 1.5, 0.5),
      '-': () => zoom(1.5, 0.5),
      '0': () => show(whole),
    }
    if (zooms[event.key]) {
      event.preventDefault()
      zooms[event.key]()
      return
    }
    if (event.key === 'Escape') setKeyed(null)
    const from = active ?? nowStop
    const to = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: stops.length - 1 }[event.key]
    if (to === undefined) return
    event.preventDefault()
    setHover(null)
    setAnnounce(true)
    setKeyed(Math.min(Math.max(to, 0), stops.length - 1))
  }

  // Every bucket, the running one last.
  const nowStop = count - 1
  const stop = stops[active ?? nowStop]
  const point = points[stop.index]
  const previousName = capitalize(previousLabel)
  const rows: ChartReadingRow[] = [{ key: 'clicks', label: 'Clicks', value: point.visits }]
  if (compared && point.previous !== null)
    rows.push({ key: 'previous', label: previousName, value: point.previous })
  const reading = { label: stop.kind === 'now' ? `${point.label} so far` : point.label, rows }
  // Where the card stands: at the point under the pointer, or at the stop the keyboard reads.
  const readAt =
    hover !== null && hoverAt !== null
      ? { x: hover * 100, y: y(smoothPathValue(current, hoverAt)) }
      : keyed !== null
        ? { x: x(stops[keyed].at), y: y(points[stops[keyed].index].visits) }
        : null

  const plotted = (values: ReadonlyArray<readonly [number, number]>) =>
    smoothPath(values.map(([at, value]) => [x(at), y(value)] as const))
  // One smooth curve across every bucket; the running bucket's stretch swaps the gradient fill for subtle
  // diagonal hatching so a bucket half through never reads as a drop.
  const split = count > 2
  const fullCurve = plotted(current)
  const runningStart = count - 1.5
  const runningAt = x(runningStart)
  const completedWidth = split ? Math.max(0, Math.min(100, runningAt)) : 100
  const last = current.at(-1)
  const hatchAreaPath =
    split && last !== undefined
      ? `${smoothPath(current.map(([at, value]) => [x(at) / 100, y(value) / 100] as const))} L ${x(last[0]) / 100} 1 L ${x(current[0][0]) / 100} 1 Z`
      : null
  const inView = (position: number) => position >= -0.5 && position <= 100.5
  // Gridlines at the asked frame's step, so they slide with the view rather than change as it eases.
  const gridlines = Array.from(
    { length: Math.floor(high / target.step) + 1 },
    (_, index) => index * target.step,
  )
  // The whole span keeps its ranked labels; zoomed in, hours are labelled once a stretch is two days or less,
  // and labels leaving the plot drop rather than pin to its edge.
  const width = finish - start
  const hourly = bucket === 'hour' && width <= 48
  const every = [1, 2, 3, 6, 12].find((hours) => width / hours <= 7) ?? 12
  const candidates = !zoomed
    ? ticks
        .map((tick, index) => ({ ...tick, rank: tickRank(index, ticks.length) }))
        .filter((tick) => tick.rank !== null && tick.at > 0)
    : hourly
      ? points
          .map((candidate, index) => ({ candidate, index }))
          .filter(({ candidate }) => Number(candidate.key.slice(11, 13)) % every === 0)
          .map(({ candidate, index }) => ({
            key: candidate.key,
            at: index,
            label: hourLabel(candidate.key),
            current: false,
            rank: 0,
          }))
      : ticks
          .filter((_, index) => index % Math.max(1, Math.ceil(ticks.length / ((end / width) * 7))) === 0)
          .map((tick) => ({ ...tick, rank: 0 }))
  const visibleTicks = zoomed ? candidates.filter((tick) => x(tick.at) > 3 && x(tick.at) < 97) : candidates
  const ended = last !== undefined && x(last[0]) <= 100.5

  return (
    <div {...stylex.props(styles.figure)}>
      <div
        ref={listen}
        role="group"
        aria-label={`Clicks per ${bucket} over the span. Arrow keys read each ${bucket}; plus and minus zoom, and 0 shows the whole span.`}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => setDrag(null)}
        onPointerCancel={() => setDrag(null)}
        onPointerLeave={leave}
        onDoubleClick={() => show(whole)}
        onKeyDown={onKeyDown}
        onBlur={leave}
        {...stylex.props(styles.plot, zoomed && styles.pannable, drag && styles.panning, focusRing.outside)}
      >
        <div aria-hidden="true" {...stylex.props(chartFrame.gutter, chartDrawing.inset)}>
          {gridlines.map((value) => (
            <span key={value} {...stylex.props(chartFrame.gridLabel, styles.top(`${y(value)}%`))}>
              {formatNumber(value, 'compact')}
            </span>
          ))}
        </div>
        <div {...stylex.props(chartFrame.area, chartDrawing.inset)}>
          {gridlines.map((value) => (
            <div
              key={value}
              {...stylex.props(
                chartFrame.grid,
                value === 0 && chartFrame.baseline,
                styles.top(`${y(value)}%`),
              )}
            />
          ))}
          {split && hatchAreaPath && last !== undefined && x(last[0]) > 0 && runningAt < 100 && (
            <div key={key} aria-hidden="true" {...stylex.props(styles.hatchWrap, chartDrawing.drawn)}>
              <div {...stylex.props(styles.hatchClipLayer, styles.clipUrl(`url("#${hatchClip}")`))}>
                <div
                  {...stylex.props(
                    styles.hatchFill,
                    styles.left(`${Math.max(0, runningAt)}%`),
                    styles.width(`${Math.max(0, Math.min(100, x(last[0])) - Math.max(0, runningAt))}%`),
                  )}
                />
              </div>
            </div>
          )}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            {...stylex.props(chartDrawing.svg, styles.clip, styles.vivid)}
          >
            {/* The fill fades from the top of the area, so the line's highest stretch carries the most weight. */}
            <defs>
              <linearGradient id={fill} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="currentColor" stopOpacity={0.2} />
                <stop offset="1" stopColor="currentColor" stopOpacity={0.02} />
              </linearGradient>
              {split && (
                <clipPath id={completedClip}>
                  <rect x={0} y={-10} width={completedWidth} height={120} />
                </clipPath>
              )}
              {hatchAreaPath && (
                <clipPath id={hatchClip} clipPathUnits="objectBoundingBox">
                  <path d={hatchAreaPath} />
                </clipPath>
              )}
            </defs>
            <g key={key} {...stylex.props(chartDrawing.drawn)}>
              <path
                d={`${fullCurve} L ${x(count - 0.5)} 100 L ${x(0.5)} 100 Z`}
                fill={`url(#${fill})`}
                clipPath={split ? `url(#${completedClip})` : undefined}
              />
              <path
                d={fullCurve}
                vectorEffect="non-scaling-stroke"
                {...stylex.props(chartDrawing.current, styles.line)}
              />
            </g>
          </svg>
          {hover !== null && hoverAt !== null && (
            <>
              <span aria-hidden="true" {...stylex.props(chartFrame.rule, styles.left(`${hover * 100}%`))} />
              <span
                aria-hidden="true"
                {...stylex.props(
                  styles.dot,
                  styles.vivid,
                  styles.reading,
                  styles.left(`${hover * 100}%`),
                  styles.top(`${y(smoothPathValue(current, hoverAt))}%`),
                )}
              />
            </>
          )}
          {hover === null && keyed !== null && inView(x(stops[keyed].at)) && (
            <>
              <ChartReadingRule x={x(stops[keyed].at)} />
              {stops[keyed].kind !== 'now' && (
                <span
                  aria-hidden="true"
                  {...stylex.props(
                    styles.dot,
                    styles.vivid,
                    styles.reading,
                    styles.glide,
                    styles.left(`${x(stops[keyed].at)}%`),
                    styles.top(`${y(points[stops[keyed].index].visits)}%`),
                  )}
                />
              )}
            </>
          )}
          {ended && (
            <span
              aria-hidden="true"
              {...stylex.props(
                chartDrawing.endpoint,
                styles.nowDot,
                styles.vivid,
                styles.left(`${x(last[0])}%`),
                styles.top(`${y(last[1])}%`),
              )}
            />
          )}
          <ChartReadingCard
            open={readAt !== null && inView(readAt.x)}
            x={readAt?.x ?? 0}
            y={Math.min(100, Math.max(0, readAt?.y ?? 0))}
            title={reading.label}
            rows={reading.rows}
            glide={hover === null}
          />
        </div>
      </div>
      <div aria-hidden="true" {...stylex.props(styles.axis, chartFrame.afterGutter)}>
        {visibleTicks.map((tick) => (
          <span
            key={tick.key}
            {...stylex.props(
              styles.tick,
              tick.rank === 1 && styles.tickRegular,
              tick.rank === 2 && styles.tickWide,
              tick.current && styles.tickCurrent,
              zoomed
                ? styles.left(`${x(tick.at)}%`)
                : x(tick.at) < 6
                  ? styles.tickStart
                  : x(tick.at) > 94
                    ? styles.tickEnd
                    : styles.left(`${x(tick.at)}%`),
            )}
          >
            {tick.label}
          </span>
        ))}
      </div>
      {leader && (
        <p {...stylex.props(styles.note)}>
          <span {...stylex.props(styles.leader)}>{leader.label}</span> drew {leader.share} of clicks
        </p>
      )}
      {announce && (
        <VisuallyHidden role="status">
          {[reading.label, ...reading.rows.map((row) => `${row.label} ${formatNumber(row.value)}`)].join(
            ', ',
          )}
        </VisuallyHidden>
      )}
    </div>
  )
}

const styles = stylex.create({
  figure: { display: 'flex', flexDirection: 'column', flexGrow: 1, minHeight: 0, gap: space.sm },
  plot: {
    position: 'relative',
    flexGrow: 1,
    minHeight: 96,
    borderRadius: radius.xs,
    cursor: 'crosshair',
    touchAction: 'pan-y',
  },
  pannable: { cursor: 'grab' },
  panning: { cursor: 'grabbing' },
  // Lines keep to the plot's width as the view moves, with room above and below for their strokes.
  clip: { clipPath: 'inset(-8px 0)' },
  // The series color with more chroma, so the line and its fill read clearly against the card.
  vivid: { color: chart.seriesVivid },
  line: { strokeWidth: 2 },
  // Diagonal hatching under the running bucket's stretch, clipped to the smooth curve area in screen pixels
  // so the 45-degree stripes never distort as the card changes aspect ratio.
  hatchWrap: {
    position: 'absolute',
    inset: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  hatchClipLayer: { position: 'absolute', inset: 0 },
  hatchFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundImage: `repeating-linear-gradient(-45deg, color-mix(in oklch, ${chart.seriesVivid} 5%, transparent) 0 4px, color-mix(in oklch, ${chart.seriesVivid} 22%, transparent) 4px 5px)`,
  },
  dot: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: radius.full,
    backgroundColor: 'currentColor',
    boxShadow: `0 0 0 2px ${background.surface}`,
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none',
  },
  nowDot: {
    position: 'absolute',
    boxSizing: 'border-box',
    width: 8,
    height: 8,
    borderRadius: radius.full,
    borderWidth: 2,
    borderStyle: 'solid',
    borderColor: 'currentColor',
    backgroundColor: background.surface,
    boxShadow: `0 0 0 4px ${chart.seriesGlow}`,
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none',
  },
  reading: { width: 7, height: 7 },
  // From the keyboard the reading's dot follows the rule's glide along the line.
  glide: {
    transitionProperty: 'left, top',
    transitionDuration: { default: '180ms', '@media (prefers-reduced-motion: reduce)': '0s' },
    transitionTimingFunction: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
  },
  // Time labels inside a soft rounded pill bar, aligned with the plot above it.
  axis: {
    position: 'relative',
    height: 26,
    borderRadius: radius.full,
    backgroundColor: background.band,
    boxShadow: `inset 0 0 0 1px ${border.subtle}`,
    overflow: 'hidden',
  },
  tick: {
    position: 'absolute',
    top: '50%',
    lineHeight: 1,
    fontSize: text.xs,
    color: content.tertiary,
    whiteSpace: 'nowrap',
    transform: 'translate(-50%, -50%)',
    fontVariantNumeric: 'tabular-nums',
  },
  tickCurrent: { fontWeight: 500, color: content.primary },
  // Labels near the ends keep clear of the rounded bar caps.
  tickStart: { left: 12, transform: 'translateY(-50%)' },
  tickEnd: { right: 12, transform: 'translateY(-50%)' },
  tickRegular: { display: { default: 'block', [dashboardTiers.compact]: 'none' } },
  tickWide: { display: { default: 'none', [dashboardTiers.wide]: 'block' } },
  left: (value: string) => ({ left: value }),
  top: (value: string) => ({ top: value }),
  width: (value: string) => ({ width: value }),
  clipUrl: (value: string) => ({ clipPath: value }),
  // The note shows only where the card is tall.
  note: {
    display: { default: 'none', [dashboardTiers.tall]: 'block' },
    margin: 0,
    marginTop: space.xs,
    fontSize: text.sm,
    lineHeight: '18px',
    color: content.secondary,
  },
  leader: { fontWeight: 500, color: content.primary },
})
