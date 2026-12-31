import { useMemo, useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { border, chart, content, primary, radius, text } from '@/styles/tokens.stylex'
import { focusRing } from '@/styles/focus-ring'
import { visuallyHidden } from '@/styles/visually-hidden'
import { capitalize } from '@/components/ui/capitalize'
import { formatNumber } from '@/components/ui/format-number'
import { ChartTable } from './chart-table'
import { timeSeriesLayout } from './time-series-layout'
import { smoothPath } from './smooth-path'
import { letterMarkers } from './letter-markers'
import { changeMarker } from './change-marker'
import { livelineMarks } from './liveline-marks'
import { niceStep } from './nice-step'
import { tickRank } from './tick-rank'
import { SeriesFill } from './series-fill'
import { CHART_GUTTER, chartFrame } from './chart-frame'
import { chartDrawing } from './chart-drawing'
import { ChartReadingRule } from './chart-reading-rule'
import { ChartReadingCard, type ChartReadingRow } from './chart-reading-card'

export type TimeSeriesPoint = {
  key: string
  // Long label for readouts, such as "Mon, Sep 28"; short label for the axis, such as "Sep 28".
  label: string
  shortLabel: string
  value: number
  secondary?: number
}

// A change that happened during a point, such as an edit; it gets a marker on the chart.
export type TimeSeriesMarker = { key: string; label: string }

// An inclusive range of point indexes.
export type TimeSeriesRange = { start: number; end: number }

const moves: Record<string, (index: number, last: number) => number> = {
  ArrowLeft: (index) => Math.max(0, index - 1),
  ArrowRight: (index, last) => Math.min(last, index + 1),
  Home: () => 0,
  End: (_, last) => last,
}

const ordered = (a: number, b: number): TimeSeriesRange => ({ start: Math.min(a, b), end: Math.max(a, b) })

// Values per period in Home Traffic's drawing: a hairline over a soft fill, against round gridlines whose values
// sit in a gutter, above a band of time labels, the latest value marked with a small open ring. The period under
// the pointer or arrow keys gets a rule and, beside it, a card reading its values; arrowing announces it. With onSelectionChange, dragging across the plot (or Shift with the arrow keys)
// selects a range and Escape clears it. With lettered, up to 26 change markers get letters keyed to a ChangeList
// beside the chart; without it a marker shows how many changes it holds and the card spells them out. Zero
// and table views keep the plot and axis footprint, so asynchronous series cannot move surrounding sections.
export function TimeSeries({
  points,
  label,
  unit,
  secondaryUnit,
  comparison,
  markers = [],
  selection = null,
  onSelectionChange,
  view = 'chart',
  lettered = false,
}: {
  points: readonly TimeSeriesPoint[]
  // Names the chart, such as "Clicks per day".
  label: string
  // Plural, lowercase units for readouts, such as "clicks" and "visitors".
  unit: string
  secondaryUnit?: string
  // Values at the same offsets in the span before; never cumulative totals.
  comparison?: { label: string; values: readonly number[] } | null
  markers?: readonly TimeSeriesMarker[]
  selection?: TimeSeriesRange | null
  onSelectionChange?: (range: TimeSeriesRange | null) => void
  view?: 'chart' | 'table'
  lettered?: boolean
}) {
  const [active, setActive] = useState<number | null>(null)
  const [drag, setDrag] = useState<{ anchor: number; range: TimeSeriesRange } | null>(null)
  // Only keyboard reading and committed selections are announced; hovering stays silent.
  const [announcement, setAnnouncement] = useState('')
  // Everything drawn from the series, kept while a reading moves across it.
  const geometry = useMemo(() => {
    const named = letterMarkers(markers)
    const changes = new Map<string, typeof named>()
    for (const marker of named) changes.set(marker.key, [...(changes.get(marker.key) ?? []), marker])
    const indexOf = new Map(points.map((point, index) => [point.key, index]))
    const peak = Math.max(0, ...points.map((point) => point.value))
    // Retention can leave no comparison, and incomplete or invalid series must never draw a misleading line.
    const compared =
      comparison &&
      comparison.values.length === points.length &&
      comparison.values.every((value) => Number.isFinite(value) && value >= 0) &&
      comparison.values.some((value) => value > 0)
        ? comparison
        : null
    const domainPeak = Math.max(peak, ...(compared?.values ?? []))
    // Gridlines at round steps up to the first one above the peak, as Home's Traffic sets them.
    const step = niceStep(domainPeak)
    const top = Math.max(step, Math.ceil(domainPeak / step) * step)
    const y = (value: number) => 100 - (value / top) * 100
    const x = (index: number) => ((index + 0.5) / points.length) * 100
    // Each value sits over the middle of its period.
    const coordinates = points.map((row, index) => [x(index), y(row.value)] as const)
    // The last period is still running, so its stretch of the line is dashed rather than read as a drop.
    const split = coordinates.length > 2
    const line = smoothPath(split ? coordinates.slice(0, -1) : coordinates)
    const area =
      coordinates.length > 0
        ? `${smoothPath(coordinates)} L ${coordinates.at(-1)?.[0]} 100 L ${coordinates[0][0]} 100 Z`
        : ''
    // Markers closer than about a 24th of the chart share one pill, so letters never overlap.
    const spacing = Math.max(1, Math.ceil(points.length / 24))
    const pills: Array<{ index: number; letters: string }> = []
    const guides = new Set<number>()
    for (const marker of named) {
      const index = indexOf.get(marker.key)
      if (index === undefined) continue
      guides.add(index)
      const previous = pills.at(-1)
      if (previous && index - previous.index < spacing) previous.letters += marker.letter
      else pills.push({ index, letters: marker.letter })
    }
    return {
      named,
      changes,
      peak,
      compared,
      x,
      y,
      coordinates,
      line,
      previous: compared ? smoothPath(compared.values.map((value, index) => [x(index), y(value)])) : null,
      running: split ? smoothPath(coordinates.slice(-2)) : null,
      area,
      gridlines: Array.from({ length: Math.round(top / step) + 1 }, (_, index) => index * step),
      pills,
      guides: [...guides],
      ticks: points
        .map((point, index) => ({ point, index, rank: tickRank(index, points.length) }))
        .filter((tick) => tick.rank !== null),
    }
  }, [points, markers, comparison])
  const {
    named,
    changes,
    peak,
    compared,
    x,
    y,
    coordinates,
    line,
    previous,
    running,
    area,
    gridlines,
    pills,
    guides,
    ticks,
  } = geometry
  const changesAt = (key: string) => changes.get(key) ?? []
  if (view === 'table')
    return (
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        {...stylex.props(styles.tableViewport(timeSeriesLayout.chartHeight), focusRing.inside)}
      >
        <ChartTable
          caption={label}
          columns={[
            { label: 'Period', nowrap: true },
            { label: capitalize(unit), numeric: true },
            ...(secondaryUnit ? [{ label: capitalize(secondaryUnit), numeric: true }] : []),
            ...(compared ? [{ label: capitalize(compared.label), numeric: true }] : []),
            ...(named.length ? [{ label: 'Changes' }] : []),
          ]}
          rows={points.map((point, index) => ({
            key: point.key,
            cells: [
              point.label,
              formatNumber(point.value),
              ...(secondaryUnit ? [formatNumber(point.secondary ?? 0)] : []),
              ...(compared ? [formatNumber(compared.values[index])] : []),
              ...(named.length
                ? [
                    changesAt(point.key).map((marker) => (
                      <span key={marker.letter} {...stylex.props(styles.tableChange)}>
                        {marker.label}
                      </span>
                    )),
                  ]
                : []),
            ],
          }))}
        />
      </div>
    )
  const last = points.length - 1
  // Points can shrink after a refetch; indexes past the end are ignored.
  const current = active === null || active > last ? null : active
  const within = (range: TimeSeriesRange | null) =>
    range && range.start >= 0 && range.end <= last ? range : null
  const range = within(drag?.range ?? selection)
  const describe = (index: number) => {
    const at = points[index]
    return [
      `${at.label}: ${formatNumber(at.value)} ${unit}`,
      secondaryUnit && `${formatNumber(at.secondary ?? 0)} ${secondaryUnit}`,
      compared && `${formatNumber(compared.values[index])} ${compared.label}`,
      ...changesAt(at.key).map((marker) => marker.label),
    ]
      .filter(Boolean)
      .join(', ')
  }
  const describeRange = ({ start, end }: TimeSeriesRange) =>
    start === end
      ? `Selected ${points[start].label}`
      : `Selected ${points[start].label} to ${points[end].label}`
  const indexAt = (element: HTMLElement, clientX: number) => {
    const box = element.getBoundingClientRect()
    const at = (clientX - box.left - CHART_GUTTER) / Math.max(1, box.width - CHART_GUTTER)
    return Math.min(last, Math.max(0, Math.floor(at * points.length)))
  }
  const selectable = Boolean(onSelectionChange)
  const instructions = selectable
    ? 'Use the arrow keys to read each period, Shift with the arrow keys to select a range and Escape to clear it.'
    : 'Use the arrow keys to read each period.'
  const readChanges = current === null ? [] : changesAt(points[current].key)
  const readRows: ChartReadingRow[] = []
  if (current !== null) {
    readRows.push({ key: 'value', label: capitalize(unit), value: points[current].value, mark: 'current' })
    if (compared)
      readRows.push({
        key: 'compared',
        label: capitalize(compared.label),
        value: compared.values[current],
        mark: 'previous',
      })
    if (secondaryUnit)
      readRows.push({
        key: 'secondary',
        label: capitalize(secondaryUnit),
        value: points[current].secondary ?? 0,
      })
  }
  return (
    <figure {...stylex.props(styles.figure(timeSeriesLayout.gap))}>
      {peak === 0 ? (
        <p {...stylex.props(styles.empty(timeSeriesLayout.plotHeight), chartFrame.afterGutter)}>
          No {unit} in this period
        </p>
      ) : (
        <div
          tabIndex={0}
          role="group"
          aria-label={`${label}, peaking at ${formatNumber(peak)} ${unit}. ${instructions}`}
          onPointerDown={(event) => {
            const index = indexAt(event.currentTarget, event.clientX)
            setActive(index)
            if (!selectable || event.button !== 0) return
            event.currentTarget.setPointerCapture(event.pointerId)
            setDrag({ anchor: index, range: { start: index, end: index } })
          }}
          onPointerMove={(event) => {
            const index = indexAt(event.currentTarget, event.clientX)
            setActive(index)
            if (drag) setDrag({ anchor: drag.anchor, range: ordered(drag.anchor, index) })
          }}
          onPointerUp={() => {
            if (!drag) return
            onSelectionChange?.(drag.range)
            setAnnouncement(describeRange(drag.range))
            setDrag(null)
          }}
          onPointerCancel={() => setDrag(null)}
          onPointerLeave={() => {
            if (!drag) setActive(null)
          }}
          onFocus={() => {
            const index = current ?? range?.end ?? last
            setActive(index)
            setAnnouncement(describe(index))
          }}
          onBlur={() => setActive(null)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && selection) {
              event.preventDefault()
              onSelectionChange?.(null)
              setAnnouncement('Selection cleared')
              return
            }
            const move = moves[event.key]
            if (!move) return
            event.preventDefault()
            const from = current ?? range?.end ?? last
            const to = move(from, last)
            setActive(to)
            if (event.shiftKey && selectable) {
              // The edge under the caret moves; from anywhere else a new range starts at the caret.
              const anchor =
                range && from === range.start ? range.end : range && from === range.end ? range.start : from
              const next = ordered(anchor, to)
              onSelectionChange?.(next)
              setAnnouncement(`${describe(to)}. ${describeRange(next)}`)
            } else setAnnouncement(describe(to))
          }}
          {...stylex.props(styles.plot(timeSeriesLayout.plotHeight), selectable && styles.selectable)}
        >
          <div
            aria-hidden="true"
            {...stylex.props(chartFrame.gutter, chartDrawing.inset, pills.length > 0 && styles.markerInset)}
          >
            {gridlines.map((value) => (
              <span key={value} {...stylex.props(chartFrame.gridLabel, styles.top(`${y(value)}%`))}>
                {formatNumber(value, 'compact')}
              </span>
            ))}
          </div>
          <div
            aria-hidden="true"
            {...stylex.props(
              chartFrame.area,
              chartDrawing.inset,
              pills.length > 0 && styles.markerInset,
              styles.area,
            )}
          >
            {gridlines.map((value) => (
              <span
                key={value}
                {...stylex.props(
                  chartFrame.grid,
                  value === 0 && chartFrame.baseline,
                  styles.top(`${y(value)}%`),
                )}
              />
            ))}
            {range && (
              <span
                {...stylex.props(
                  styles.selection,
                  styles.span(
                    `${(range.start / points.length) * 100}%`,
                    `${((range.end - range.start + 1) / points.length) * 100}%`,
                  ),
                )}
              />
            )}
            {guides.map((index) => (
              <span
                key={points[index].key}
                {...stylex.props(
                  chartDrawing.change,
                  styles.left(`${x(index)}%`),
                  styles.top(`${coordinates[index][1]}%`),
                )}
              />
            ))}
            {pills.map((pill) => (
              <span
                key={pill.index}
                {...stylex.props(changeMarker.root, styles.marker, styles.left(`${x(pill.index)}%`))}
              >
                {!lettered
                  ? pill.letters.length
                  : pill.letters.length > 2
                    ? `${pill.letters[0]}–${pill.letters.at(-1)}`
                    : pill.letters}
              </span>
            ))}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" {...stylex.props(chartDrawing.svg)}>
              {previous && (
                <path
                  d={previous}
                  vectorEffect="non-scaling-stroke"
                  {...stylex.props(chartDrawing.previous)}
                />
              )}
              <g key={`${points[0]?.key}:${points.length}`} {...stylex.props(chartDrawing.drawn)}>
                <SeriesFill d={area} />
                <path d={line} vectorEffect="non-scaling-stroke" {...stylex.props(chartDrawing.current)} />
                {running && (
                  <path
                    d={running}
                    vectorEffect="non-scaling-stroke"
                    {...stylex.props(chartDrawing.current, styles.running)}
                  />
                )}
              </g>
            </svg>
            {current !== null && <ChartReadingRule x={coordinates[current][0]} />}
            <ChartReadingCard
              open={current !== null}
              x={coordinates[current ?? last][0]}
              y={coordinates[current ?? last][1]}
              title={points[current ?? last].label}
              rows={readRows}
              glide
            >
              {readChanges.length > 0 &&
                readChanges.map((marker) => (
                  <p key={marker.letter} {...stylex.props(styles.cardChange)}>
                    {lettered && `${marker.letter} `}
                    {marker.label}
                  </p>
                ))}
            </ChartReadingCard>
            {/* The latest value, and the one being read. */}
            {[...new Set([current ?? last, last])].map((index) => (
              <span
                key={index}
                {...stylex.props(
                  livelineMarks.openEndpoint,
                  index === last && chartDrawing.endpoint,
                  styles.left(`${coordinates[index][0]}%`),
                  styles.top(`${coordinates[index][1]}%`),
                )}
              />
            ))}
          </div>
        </div>
      )}
      <p role="status" {...stylex.props(visuallyHidden.root)}>
        {announcement}
      </p>
      <div aria-hidden="true" {...stylex.props(chartFrame.axis)}>
        {ticks.map(({ point: tick, index, rank }) => (
          <span
            key={tick.key}
            {...stylex.props(
              chartFrame.tick,
              rank === 1 && styles.tickRegular,
              rank === 2 && styles.tickWide,
              index === last && chartFrame.tickCurrent,
              x(index) < 6
                ? chartFrame.tickStart
                : x(index) > 94
                  ? chartFrame.tickEnd
                  : styles.left(`${x(index)}%`),
            )}
          >
            {tick.shortLabel}
          </span>
        ))}
      </div>
      <p
        aria-hidden="true"
        {...stylex.props(
          chartDrawing.legend,
          chartFrame.afterGutter,
          styles.legend(timeSeriesLayout.legendHeight),
        )}
      >
        {peak > 0 && (
          <>
            <span {...stylex.props(chartDrawing.legendItem)}>
              <span {...stylex.props(chartDrawing.legendMark, chartDrawing.legendCurrent)} />
              {capitalize(unit)}
            </span>
            {compared && (
              <span {...stylex.props(chartDrawing.legendItem)}>
                <span {...stylex.props(chartDrawing.legendMark, chartDrawing.legendPrevious)} />
                {capitalize(compared.label)}
              </span>
            )}
          </>
        )}
      </p>
    </figure>
  )
}

const styles = stylex.create({
  figure: (gap: number) => ({
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap,
    margin: 0,
    containerType: 'inline-size',
    containerName: 'time-series',
  }),
  tableViewport: (height: number) => ({
    height,
    minWidth: 0,
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
    scrollbarGutter: 'stable',
  }),
  empty: (height: number) => ({
    display: 'grid',
    placeItems: 'center',
    height,
    boxSizing: 'border-box',
    margin: 0,
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: border.default,
    fontSize: text.sm,
    color: content.secondary,
  }),
  plot: (height: number) => ({
    position: 'relative',
    height,
    boxSizing: 'border-box',
    borderRadius: radius.xs,
    outline: { default: null, ':focus-visible': `2px solid ${primary.border}` },
    outlineOffset: 4,
    touchAction: 'pan-y',
    cursor: 'crosshair',
  }),
  selectable: { userSelect: 'none' },
  // Only visible change pills need extra space above the drawing.
  markerInset: { top: 24 },
  area: { color: chart.series, pointerEvents: 'none' },
  legend: (height: number) => ({ height, justifyContent: 'flex-end', overflow: 'hidden' }),
  selection: {
    position: 'absolute',
    top: -4,
    bottom: 0,
    borderRadius: radius.xs,
    backgroundColor: chart.seriesGlow,
    boxShadow: `inset 0 0 0 1px ${chart.series}`,
  },
  span: (start: string, width: string) => ({ insetInlineStart: start, width }),
  running: { strokeDasharray: '4 4' },
  left: (value: string) => ({ left: value }),
  top: (value: string) => ({ top: value }),
  marker: { position: 'absolute', top: -22, transform: 'translateX(-50%)' },
  // More time labels as the chart widens, at the widths dashboard tiers use.
  tickRegular: { display: { default: 'none', '@container time-series (width >= 360px)': 'block' } },
  tickWide: { display: { default: 'none', '@container time-series (width >= 560px)': 'block' } },
  cardChange: { margin: 0, color: content.primary },
  // One change per line in the table view.
  tableChange: { display: 'block' },
})
