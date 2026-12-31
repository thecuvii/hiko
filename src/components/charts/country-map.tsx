import { useId, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import * as stylex from '@stylexjs/stylex'
import { border, chart, primary } from '@/styles/tokens.stylex'
import { countryMapGeometry } from './country-map-geometry'

// Visits from one country, by ISO 3166-1 alpha-2 code.
export type CountryMapClick = { country: string; visits: number }

// The country currently being read and its anchor on the map, across and down from 0 to 100.
// Readings from hovering the map track the pointer (`glide: false`); readings anchored to a country
// glide between countries (`glide: true`).
export type CountryMapReading = { country: string; x: number; y: number; glide: boolean }

const shadeFill = (amount: string) => `color-mix(in oklch, ${chart.series} ${amount}, ${chart.seriesGlow})`

// A flat 2D Miller map of the countries in SVG, fitting its container at the land's own shape, straight on
// the card with no sea or edge of its own: faint land, hairline borders and thin coastlines. Countries with
// clicks take the data green by the log of their visits against the busiest, so a long tail still reads apart
// from bare land, and active countries are outlined. Pointing at a country with clicks reports it to
// `onCountryHover` and anchors `renderReading` under the pointer; passing `readingCountry` anchors
// `renderReading` at that country's position on the map instead. Callers give it its box and pair it with a
// list or table carrying the numbers.
export function CountryMap({
  clicks,
  activeCountries = [],
  readingCountry = null,
  onCountryHover,
  renderReading,
}: {
  // Visits per country with clicks, each country by ISO 3166-1 alpha-2 code.
  clicks: readonly CountryMapClick[]
  activeCountries?: readonly string[]
  // A country whose reading is anchored on the map (for example, when hovered in a list beside the map).
  readingCountry?: string | null
  onCountryHover?: (country: string | null) => void
  renderReading?: (reading: CountryMapReading | null) => ReactNode
}) {
  const root = useRef<HTMLDivElement>(null)
  const clipId = useId()
  const geometry = countryMapGeometry()
  const [hover, setHover] = useState<{ country: string; x: number; y: number } | null>(null)

  const shades = useMemo(() => {
    const most = Math.log1p(Math.max(1, ...clicks.map((row) => row.visits)))
    return clicks.flatMap(({ country, visits }) => {
      const shape = geometry.countries.get(country)
      if (!shape || !(visits > 0)) return []
      const ratio = Math.log1p(visits) / most
      const percent = Math.round(ratio * 1000) / 10
      return [{ code: country, fill: shape.fill, color: shadeFill(`${percent}%`), ratio }]
    })
  }, [clicks, geometry])

  const liveHover = hover && shades.some((shade) => shade.code === hover.country) ? hover : null
  const hoveredCountry = hover?.country ?? null

  const outlined = useMemo(() => {
    const codes = new Set(activeCountries)
    if (readingCountry !== null) codes.add(readingCountry)
    if (liveHover) codes.add(liveHover.country)
    return [...codes].flatMap((code) => {
      const country = geometry.countries.get(code)
      return country ? [{ code, outline: country.outline }] : []
    })
  }, [activeCountries, geometry, liveHover, readingCountry])

  const reading = useMemo<CountryMapReading | null>(() => {
    if (readingCountry !== null) {
      const center = geometry.center(readingCountry)
      return center ? { country: readingCountry, x: center.x, y: center.y, glide: true } : null
    }
    return liveHover ? { ...liveHover, glide: false } : null
  }, [geometry, liveHover, readingCountry])

  const handlePointerMove = (event: PointerEvent<SVGGElement>) => {
    const target = event.target instanceof SVGElement ? event.target.dataset.country : undefined
    const box = root.current?.getBoundingClientRect()
    if (!target || !box || !box.width || !box.height) return
    const x = Math.min(100, Math.max(0, ((event.clientX - box.left) / box.width) * 100))
    const y = Math.min(100, Math.max(0, ((event.clientY - box.top) / box.height) * 100))
    setHover({ country: target, x, y })
    if (hoveredCountry !== target) onCountryHover?.(target)
  }

  const handlePointerLeave = () => {
    setHover(null)
    if (hoveredCountry !== null) onCountryHover?.(null)
  }

  return (
    <div ref={root} aria-hidden="true" {...stylex.props(styles.root)}>
      <svg viewBox={geometry.viewBox} preserveAspectRatio="xMidYMid meet" {...stylex.props(styles.svg)}>
        <defs>
          <clipPath id={clipId}>
            <rect {...geometry.clipRect} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <path d={geometry.land} fillRule="evenodd" {...stylex.props(styles.land)} />
          <g onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave}>
            {shades.map((shade) => (
              <path
                key={shade.code}
                data-country={shade.code}
                d={shade.fill}
                fillRule="evenodd"
                {...stylex.props(
                  styles.country,
                  styles.shade(shade.color, Math.round((0.35 + shade.ratio * 0.65) * 100) / 100),
                )}
              />
            ))}
          </g>
          <path
            d={geometry.borders}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            strokeLinecap="round"
            {...stylex.props(styles.border)}
          />
          <path
            d={geometry.coastlines}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            strokeLinecap="round"
            {...stylex.props(styles.coastline)}
          />
          {outlined.map((country) => (
            <path
              key={country.code}
              d={country.outline}
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
              strokeLinecap="round"
              {...stylex.props(styles.activeOutline)}
            />
          ))}
        </g>
      </svg>
      {renderReading?.(reading)}
    </div>
  )
}

const styles = stylex.create({
  root: { position: 'relative', width: '100%', height: '100%' },
  svg: { display: 'block', width: '100%', height: '100%' },
  // A quiet map: faint land, hairline coastlines and borders. In forced-colors mode, bare land stays Canvas
  // while countries with clicks take Highlight so traffic shading remains distinct.
  land: {
    fill: { default: border.default, '@media (forced-colors: active)': 'Canvas' },
    stroke: 'none',
    pointerEvents: 'none',
  },
  country: { stroke: 'none' },
  shade: (fill: string, forcedOpacity: number) => ({
    fill: { default: fill, '@media (forced-colors: active)': 'Highlight' },
    fillOpacity: { default: 1, '@media (forced-colors: active)': forcedOpacity },
  }),
  border: {
    fill: 'none',
    stroke: { default: border.subtle, '@media (forced-colors: active)': 'GrayText' },
    strokeWidth: 1,
    pointerEvents: 'none',
  },
  coastline: {
    fill: 'none',
    stroke: { default: border.handle, '@media (forced-colors: active)': 'CanvasText' },
    strokeWidth: 1,
    pointerEvents: 'none',
  },
  activeOutline: {
    fill: 'none',
    stroke: { default: primary.border, '@media (forced-colors: active)': 'CanvasText' },
    strokeWidth: { default: 1.25, '@media (forced-colors: active)': 2 },
    pointerEvents: 'none',
  },
})
