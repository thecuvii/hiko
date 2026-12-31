import * as stylex from '@stylexjs/stylex'
import { useId, useMemo, useState } from 'react'
import type { FocusEvent, KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import { radians } from '@/components/charts/radians'
import { formatNumber } from '@/components/ui/format-number'
import { pluralize } from '@/components/ui/pluralize'
import { dimensionLabel } from '@/modules/analytics/dimension-label'
import { hasValidCoordinates } from '@/modules/analytics/has-valid-coordinates'
import { liveAnalyticsPeriod } from '@/modules/analytics/live-analytics-period'
import type { LiveAnalyticsResult } from '@/modules/analytics/live-analytics-result'
import {
  background,
  border,
  content,
  effect,
  font,
  live,
  primary,
  radius,
  space,
  text,
} from '@/styles/tokens.stylex'
import { visuallyHidden } from '@/styles/visually-hidden'
import { formatLiveAnalyticsTime } from './format-live-analytics-time'
import { liveAnalyticsLandDots } from './live-analytics-land-dots'
import type { LiveAnalyticsMapAppearance } from './live-analytics-map-appearance'

type Marker = {
  key: string
  column: number
  row: number
  visits: number
  latestEventAt: number
  clicksLast5Minutes: number
  lat: number
  lng: number
  countries: Array<{ code: string; label: string; visits: number }>
}

// Traffic cells stay coarse and stable; denser land only changes the backdrop.
const west = -170
const north = 80
const step = 2.5
const columns = 144
const height = 84
const mercator = (lat: number) =>
  Math.log(Math.tan(Math.PI / 4 + radians(Math.max(-85, Math.min(85, lat))) / 2))
const top = mercator(north)
const projection = liveAnalyticsLandDots.projection
const mapWidth = projection.width
const mapHeight = projection.height
const displayTop = mercator(projection.north)
const cellPitch = radians(step) * projection.scale
// Degrees east of the west edge, so the date line never splits a cell.
const eastward = (lng: number) => (((lng - west) % 360) + 360) % 360
// One round-cap path keeps the fine land grid out of the interactive marker tree.
const landPitch = mapWidth / liveAnalyticsLandDots.columns
const land = liveAnalyticsLandDots.rows
  .flatMap((line, row) =>
    [...line].flatMap((cell, column) =>
      cell === '#' ? [`M${(column + 0.5) * landPitch} ${(row + 0.5) * landPitch}h.01`] : [],
    ),
  )
  .join('')
// Display the same coarse cell centers in the land's uniformly fitted Mercator projection.
function project(marker: Pick<Marker, 'column' | 'row'>) {
  return {
    x: projection.offsetX + radians((marker.column + 0.5) * step) * projection.scale,
    y: (displayTop - top + radians((marker.row + 0.5) * step)) * projection.scale,
  }
}
const coordinate = (value: number, positive: string, negative: string) =>
  `${Math.abs(Math.round(value))}°${value < 0 ? negative : positive}`
const near = (marker: Marker) => `${coordinate(marker.lat, 'N', 'S')} ${coordinate(marker.lng, 'E', 'W')}`
const holds = (marker: Marker, country: string | null) =>
  marker.countries.some((item) => item.code === country)
// A dot's diameter grows with the square root of its clicks, so its area follows volume. Cells set the scale;
// the pixel floor keeps small maps readable.
const share = (marker: Marker, most: number) => Math.sqrt(marker.visits / most)
const cells = (marker: Marker, most: number) => 0.6 + 1.1 * share(marker, most)
const pixels = (marker: Marker, most: number) => 3 + 6 * share(marker, most)
const directions: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

// Points in one cell merge: clicks add up, the latest click wins and every country keeps its own count.
const locate = (points: LiveAnalyticsResult['points']): Marker[] => {
  const merged = new Map<
    string,
    {
      column: number
      row: number
      visits: number
      latestEventAt: number
      clicksLast5Minutes: number
      lat: number
      east: number
      countries: Map<string, number>
    }
  >()
  for (const point of points) {
    if (!hasValidCoordinates(point.lat, point.lng) || !(point.visits > 0)) continue
    const east = eastward(point.lng)
    const column = Math.min(columns - 1, Math.floor(east / step))
    const row = Math.min(height - 1, Math.max(0, Math.floor((top - mercator(point.lat)) / radians(step))))
    const key = `${column}:${row}`
    const cell = merged.get(key) ?? {
      column,
      row,
      visits: 0,
      latestEventAt: 0,
      clicksLast5Minutes: 0,
      lat: 0,
      east: 0,
      countries: new Map<string, number>(),
    }
    cell.visits += point.visits
    cell.latestEventAt = Math.max(cell.latestEventAt, point.latestEventAt)
    cell.clicksLast5Minutes += point.clicksLast5Minutes
    cell.lat += point.lat * point.visits
    cell.east += east * point.visits
    cell.countries.set(point.country, (cell.countries.get(point.country) ?? 0) + point.visits)
    merged.set(key, cell)
  }
  return [...merged]
    .map(([key, cell]) => ({
      key,
      column: cell.column,
      row: cell.row,
      visits: cell.visits,
      latestEventAt: cell.latestEventAt,
      clicksLast5Minutes: cell.clicksLast5Minutes,
      lat: cell.lat / cell.visits,
      lng: ((west + cell.east / cell.visits + 540) % 360) - 180,
      countries: [...cell.countries]
        .map(([code, visits]) => ({ code, label: dimensionLabel('country', code), visits }))
        .sort((a, b) => b.visits - a.visits || a.label.localeCompare(b.label)),
    }))
    .sort((a, b) => b.visits - a.visits || a.row - b.row || a.column - b.column)
}

// The next marker in an arrow's direction: the nearest one ahead, with sideways distance counting double.
const toward = (markers: Marker[], from: Marker, [x, y]: [number, number]) => {
  let best: Marker | undefined
  let score = Infinity
  for (const marker of markers) {
    const dx = marker.column - from.column
    const dy = marker.row - from.row
    const along = dx * x + dy * y
    const across = Math.abs(dx * y) + Math.abs(dy * x)
    if (along > 0 && along + 2 * across < score) {
      best = marker
      score = along + 2 * across
    }
  }
  return best
}

const bounded = (value: number | undefined, fallback: number, min: number, max: number) =>
  value !== undefined && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
const appearanceValues = (appearance?: LiveAnalyticsMapAppearance) => ({
  coreSize: bounded(appearance?.coreSize, 3, 1, 6),
  haloStrength: bounded(appearance?.haloStrength, 1, 0, 2),
  haloRadius: bounded(appearance?.haloRadius, 1, 0.25, 2.5),
  markerScale: bounded(appearance?.markerScale, 1, 0.5, 2),
})
const indicatorPaint = (strength: number, radius: number) => {
  const color = (percent: number) =>
    `color-mix(in oklch, ${primary.border} ${Math.min(100, percent * strength)}%, transparent)`
  return {
    gradient: `radial-gradient(circle, ${color(85)} 0%, ${color(40)} 30%, ${color(16)} 52%, transparent 80%)`,
    shadow: `0 0 ${6 * radius}px ${color(25)}, 0 0 ${12 * radius}px ${color(12)}`,
  }
}

// Fine Natural Earth dots describe the land; coarse traffic dots retain approximate locations. Their area
// always follows selected-period clicks. A bright, static ring marks activity in the last five minutes.
// The pointer and keyboard use the same traffic cells; selecting a dot focuses its country.
export function LiveAnalyticsMap({
  points,
  period,
  activeCountry,
  previewCountry = null,
  onSelectCountry,
  appearance,
}: {
  points: LiveAnalyticsResult['points']
  period: LiveAnalyticsResult['window'] | null
  activeCountry: string | null
  previewCountry?: string | null
  onSelectCountry: (country: string | null) => void
  appearance?: LiveAnalyticsMapAppearance
}) {
  const hint = useId()
  const markers = useMemo(() => locate(points), [points])
  const markerTimes = useMemo(
    () =>
      new Map(
        markers.map((marker) => [
          marker.key,
          marker.latestEventAt > 0
            ? formatLiveAnalyticsTime(marker.latestEventAt, { referenceAt: period?.end })
            : null,
        ]),
      ),
    [markers, period],
  )
  const [pointed, setPointed] = useState<string | null>(null)
  const [cursor, setCursor] = useState<string | null>(null)
  const [browsing, setBrowsing] = useState(false)
  const most = markers[0]?.visits ?? 1
  const emphasis = previewCountry ?? activeCountry
  const current =
    markers.find((marker) => marker.key === cursor) ??
    markers.find((marker) => holds(marker, activeCountry)) ??
    markers[0]
  const shown = markers.find((marker) => marker.key === pointed) ?? (browsing ? current : undefined)
  const periodLabel = period ? `Last ${liveAnalyticsPeriod(period.minutes).label}` : 'Selected period'
  const shownAt = shown ? (markerTimes.get(shown.key) ?? null) : null
  const tuning = appearanceValues(appearance)
  const paint = appearance ? indicatorPaint(tuning.haloStrength, tuning.haloRadius) : null

  const nearest = (element: HTMLElement, clientX: number, clientY: number) => {
    const box = element.getBoundingClientRect()
    if (!box.width || !box.height) return undefined
    const scaleX = box.width / mapWidth
    const scaleY = box.height / mapHeight
    const x = clientX - box.left
    const y = clientY - box.top
    let best: Marker | undefined
    let distance = Infinity
    for (const marker of markers) {
      const center = project(marker)
      const gap = Math.hypot(center.x * scaleX - x, center.y * scaleY - y)
      if (gap < distance) {
        best = marker
        distance = gap
      }
    }
    if (!best) return undefined
    // Only the closest dot answers, within its own half width plus a fingertip; glow never expands the hit area.
    const side = Math.max(pixels(best, most), cells(best, most) * cellPitch * scaleX) * tuning.markerScale
    return distance <= side / 2 + 12 ? best : undefined
  }
  const point = (event: PointerEvent<HTMLDivElement>) =>
    setPointed(nearest(event.currentTarget, event.clientX, event.clientY)?.key ?? null)
  const select = (marker: Marker) => {
    setCursor(marker.key)
    onSelectCountry(holds(marker, activeCountry) ? null : marker.countries[0].code)
  }
  const click = (event: MouseEvent<HTMLDivElement>) => {
    // Keyboard presses arrive as clicks on the marker itself, which handles them.
    if (event.target !== event.currentTarget) return
    const marker = nearest(event.currentTarget, event.clientX, event.clientY)
    if (marker) select(marker)
  }
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      if (!activeCountry) return
      event.preventDefault()
      onSelectCountry(null)
      return
    }
    const key = event.target instanceof HTMLElement ? event.target.dataset.key : undefined
    const from = markers.find((marker) => marker.key === key)
    const direction = directions[event.key]
    const next =
      event.key === 'Home'
        ? markers[0]
        : event.key === 'End'
          ? markers.at(-1)
          : from && direction
            ? toward(markers, from, direction)
            : undefined
    if (!next) return
    event.preventDefault()
    setCursor(next.key)
    event.currentTarget.querySelector<HTMLElement>(`[data-key="${next.key}"]`)?.focus()
  }
  const leave = (event: FocusEvent<HTMLDivElement>) => {
    const target = event.relatedTarget
    if (!(target instanceof Node && event.currentTarget.contains(target))) setBrowsing(false)
  }

  return (
    <figure {...stylex.props(styles.figure)}>
      <div
        role="group"
        aria-label="World traffic map"
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={() => setPointed(null)}
        onClick={click}
        {...stylex.props(
          styles.map,
          styles.ratio(`${mapWidth} / ${mapHeight}`),
          pointed !== null && styles.pointing,
        )}
      >
        <svg viewBox={`0 0 ${mapWidth} ${mapHeight}`} aria-hidden="true" {...stylex.props(styles.fill)}>
          <path
            d={land}
            fill="none"
            strokeWidth={1.55}
            strokeLinecap="round"
            {...stylex.props(styles.land)}
          />
        </svg>
        {markers.length > 0 && (
          <div
            role="group"
            aria-label={`Click locations, ${pluralize(markers.length, 'place')}`}
            aria-describedby={hint}
            onKeyDown={move}
            onFocus={() => setBrowsing(true)}
            onBlur={leave}
            {...stylex.props(styles.layer)}
          >
            {markers.map((marker) => {
              const center = project(marker)
              const lit = emphasis === null || holds(marker, emphasis)
              const at = markerTimes.get(marker.key) ?? null
              return (
                <button
                  key={marker.key}
                  type="button"
                  data-key={marker.key}
                  tabIndex={marker === current ? 0 : -1}
                  aria-pressed={holds(marker, activeCountry)}
                  aria-label={`${marker.countries.map((item) => item.label).join(', ')}, near ${near(marker)}: ${pluralize(marker.visits, 'click')} in ${periodLabel.toLowerCase()}, ${pluralize(marker.clicksLast5Minutes, 'click')} in the last 5 minutes${at === null ? '' : `, latest ${at} UTC`}`}
                  onFocus={() => setCursor(marker.key)}
                  onClick={() => select(marker)}
                  {...stylex.props(
                    styles.marker,
                    styles.place(
                      `${(center.x / mapWidth) * 100}%`,
                      `${(center.y / mapHeight) * 100}%`,
                      `max(${pixels(marker, most) * tuning.markerScale}px, ${((cells(marker, most) * cellPitch * tuning.markerScale) / mapWidth) * 100}%)`,
                    ),
                    marker.key === pointed && styles.pointed,
                    holds(marker, activeCountry) && styles.chosen,
                  )}
                >
                  <span {...stylex.props(styles.dot, styles.strength(lit ? 1 : 0.22))}>
                    <span {...stylex.props(styles.history)} />
                    {marker.clicksLast5Minutes > 0 && (
                      <span
                        {...stylex.props(styles.recent, paint && styles.paint(paint.gradient, paint.shadow))}
                      >
                        <span {...stylex.props(styles.core, appearance && styles.size(tuning.coreSize))} />
                        <span {...stylex.props(styles.ring)} />
                      </span>
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        )}
        {shown && (
          <div aria-hidden="true" {...stylex.props(styles.readout, styles.anchor(...anchor(shown)))}>
            <div {...stylex.props(styles.head)}>
              <p {...stylex.props(styles.where)}>
                {shown.countries
                  .slice(0, 2)
                  .map((item) => item.label)
                  .join(' · ')}
                {shown.countries.length > 2 && ` +${shown.countries.length - 2}`}
              </p>
              <p {...stylex.props(styles.count)}>
                <span {...stylex.props(styles.value)}>{formatNumber(shown.visits)}</span>
                {shown.visits === 1 ? 'click' : 'clicks'}
              </p>
              <p {...stylex.props(styles.period)}>{periodLabel}</p>
            </div>
            {shown.countries.length > 1 && (
              <ul {...stylex.props(styles.facts)}>
                {shown.countries.slice(0, 4).map((item) => (
                  <li key={item.code} {...stylex.props(styles.fact)}>
                    <span {...stylex.props(styles.term)}>{item.label}</span>
                    <span {...stylex.props(styles.factValue)}>{formatNumber(item.visits)}</span>
                  </li>
                ))}
              </ul>
            )}
            <dl {...stylex.props(styles.facts, styles.ruled)}>
              <div {...stylex.props(styles.fact)}>
                <dt {...stylex.props(styles.term)}>Last 5 minutes</dt>
                <dd {...stylex.props(styles.factValue, shown.clicksLast5Minutes > 0 && styles.activeValue)}>
                  {formatNumber(shown.clicksLast5Minutes)}
                </dd>
              </div>
              <div {...stylex.props(styles.fact)}>
                <dt {...stylex.props(styles.term)}>Near</dt>
                <dd {...stylex.props(styles.factValue)}>{near(shown)}</dd>
              </div>
              {shownAt !== null && (
                <div {...stylex.props(styles.fact, styles.latestFact)}>
                  <dt {...stylex.props(styles.term)}>Latest · UTC</dt>
                  <dd {...stylex.props(styles.factValue)}>{shownAt}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </div>
      <div aria-hidden="true" {...stylex.props(styles.legend)}>
        <span {...stylex.props(styles.key)}>
          <span {...stylex.props(styles.samples)}>
            {[4, 6, 9].map((size) => (
              <span key={size} {...stylex.props(styles.sample, styles.size(size))} />
            ))}
          </span>
          Size = clicks · {periodLabel}
        </span>
        <span {...stylex.props(styles.key)}>
          <span {...stylex.props(styles.samples)}>
            <span {...stylex.props(styles.sample, styles.size(6), styles.sampleRecent, styles.sampleRing)} />
          </span>
          Ring · Last 5 minutes
        </span>
        <span>Approximate locations</span>
      </div>
      <p id={hint} {...stylex.props(visuallyHidden.root)}>
        Dots mark approximate click locations. Larger green dots had more clicks in{' '}
        {periodLabel.toLowerCase()}. Bright ringed dots also had clicks in the last 5 minutes, which are
        included in the selected-period total. Use the arrow keys to move between locations, Enter to focus a
        country and Escape to show every country again.
      </p>
    </figure>
  )
}

// The readout sits beside its dot, on the side with more room, sliding along its own height so it stays on
// the map near the top and bottom edges.
const anchor = (marker: Marker): [string, string, string] => {
  const center = project(marker)
  const x = center.x / mapWidth
  const y = center.y / mapHeight
  const slide = Math.round(Math.min(0.9, Math.max(0.1, y)) * 100)
  return [`${x * 100}%`, `${y * 100}%`, `translate(${x > 0.6 ? 'calc(-100% - 14px)' : '14px'}, -${slide}%)`]
}

const roomy = '@media (min-width: 1100px) and (min-height: 760px)'
const compactDesktop = '@media (min-width: 1100px) and (max-width: 1439px) and (min-height: 760px)'
const compactReadout = '@container (max-width: 620px)'

const styles = stylex.create({
  figure: { position: 'relative', margin: 0, minWidth: 0, containerType: 'inline-size' },
  map: { position: 'relative', width: '100%', touchAction: 'manipulation', userSelect: 'none' },
  ratio: (value: string) => ({ aspectRatio: value }),
  pointing: { cursor: 'pointer' },
  fill: {
    position: 'absolute',
    inset: 0,
    display: 'block',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
  },
  // Pearl-gray land stays below even the oldest observed traffic dot.
  land: { stroke: content.secondary, opacity: 0.35 },
  layer: { position: 'absolute', inset: 0, pointerEvents: 'none' },
  marker: {
    position: 'absolute',
    display: 'block',
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderRadius: '50%',
    aspectRatio: '1',
    backgroundColor: 'transparent',
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none',
    outline: { default: null, ':focus-visible': `2px solid ${content.primary}` },
    outlineOffset: 3,
  },
  place: (left: string, top: string, width: string) => ({ left, top, width }),
  pointed: { boxShadow: `0 0 0 1px ${background.canvas}, 0 0 0 2px ${content.secondary}` },
  chosen: { boxShadow: `0 0 0 1px ${background.canvas}, 0 0 0 2px ${content.primary}` },
  // Country emphasis affects both the cumulative mark and its recent-activity overlay.
  dot: {
    position: 'absolute',
    inset: 0,
    borderRadius: '50%',
    pointerEvents: 'none',
    transitionProperty: 'opacity',
    transitionDuration: { default: '160ms', '@media (prefers-reduced-motion: reduce)': '0s' },
    transitionTimingFunction: 'ease-out',
  },
  history: {
    position: 'absolute',
    inset: 0,
    borderRadius: '50%',
    backgroundColor: live.mapHistory,
    pointerEvents: 'none',
  },
  // The glow never appears on history-only cells and remains static on active cells.
  recent: {
    position: 'absolute',
    inset: 0,
    borderRadius: '50%',
    backgroundColor: 'transparent',
    backgroundImage: `radial-gradient(circle, color-mix(in oklch, ${primary.border} 85%, transparent) 0%, color-mix(in oklch, ${primary.border} 40%, transparent) 30%, color-mix(in oklch, ${primary.border} 16%, transparent) 52%, transparent 80%)`,
    boxShadow: `0 0 6px color-mix(in oklch, ${primary.border} 25%, transparent), 0 0 12px color-mix(in oklch, ${primary.border} 12%, transparent)`,
    pointerEvents: 'none',
  },
  paint: (gradient: string, shadow: string) => ({ backgroundImage: gradient, boxShadow: shadow }),
  core: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 3,
    height: 3,
    borderRadius: '50%',
    backgroundColor: primary.border,
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none',
  },
  strength: (opacity: number) => ({ opacity }),
  ring: {
    position: 'absolute',
    inset: -2,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: primary.border,
    borderRadius: '50%',
    pointerEvents: 'none',
  },
  // A raised card: the place and its clicks on top, exact figures in a ruled list below.
  readout: {
    position: 'absolute',
    zIndex: 2,
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    width: 'max-content',
    minWidth: 'min(176px, calc(100% - 16px))',
    maxWidth: 'min(240px, calc(100% - 16px))',
    padding: space.md,
    boxSizing: 'border-box',
    borderRadius: radius.md,
    backgroundColor: background.raised,
    boxShadow: effect.floating,
    pointerEvents: 'none',
  },
  anchor: (left: string, top: string, transform: string) => ({
    left: { default: left, [compactReadout]: 8 },
    top: { default: top, [compactReadout]: '50%' },
    transform: { default: transform, [compactReadout]: 'translateY(-50%)' },
  }),
  head: { display: 'flex', flexDirection: 'column', gap: 2 },
  where: {
    margin: 0,
    fontFamily: font.mono,
    fontSize: text.xs,
    lineHeight: 1.4,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    color: content.secondary,
    overflowWrap: 'anywhere',
  },
  count: {
    margin: 0,
    display: 'flex',
    alignItems: 'baseline',
    gap: 6,
    fontSize: text.sm,
    color: content.secondary,
  },
  period: {
    margin: 0,
    fontSize: text.xs,
    lineHeight: 1.4,
    color: content.tertiary,
  },
  value: {
    fontSize: text.xxl,
    fontWeight: 500,
    lineHeight: 1.15,
    letterSpacing: '-0.02em',
    fontVariantNumeric: 'tabular-nums',
    color: content.primary,
  },
  facts: { display: 'flex', flexDirection: 'column', gap: 2, margin: 0, padding: 0, listStyle: 'none' },
  ruled: {
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: border.default,
  },
  fact: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.lg,
    fontSize: text.sm,
    lineHeight: 1.5,
  },
  latestFact: { flexWrap: 'wrap', columnGap: space.sm, rowGap: 0 },
  term: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    color: content.tertiary,
  },
  factValue: {
    margin: 0,
    flexShrink: 0,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
    color: content.primary,
  },
  activeValue: { color: primary.text },
  legend: {
    position: { default: 'static', [roomy]: 'absolute' },
    insetInlineStart: { default: 0, [roomy]: 'calc(50% + 48px)', [compactDesktop]: '50%' },
    top: { default: 'auto', [roomy]: 'calc(100% + 16px)' },
    transform: { default: 'none', [roomy]: 'translateX(-50%)' },
    display: 'flex',
    flexDirection: { default: 'row', [compactDesktop]: 'column' },
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    width: 'max-content',
    maxWidth: '100%',
    columnGap: space.lg,
    rowGap: space.sm,
    marginTop: { default: space.md, [roomy]: 0 },
    fontFamily: font.mono,
    fontSize: text.xs,
    lineHeight: 1.4,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    color: content.tertiary,
    pointerEvents: 'none',
  },
  key: { display: 'flex', alignItems: 'center', gap: space.sm },
  samples: { display: 'inline-flex', alignItems: 'center', gap: 3, width: 27 },
  sample: {
    display: 'block',
    flexShrink: 0,
    borderRadius: '50%',
    backgroundColor: live.mapHistory,
  },
  sampleRecent: { backgroundColor: primary.border },
  size: (size: number) => ({ width: size, height: size }),
  sampleRing: { outline: `1px solid ${primary.border}`, outlineOffset: 2 },
})
