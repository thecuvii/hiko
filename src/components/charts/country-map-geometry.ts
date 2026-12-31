import alpha2To3 from 'countries-list/minimal/countries.2to3.min.json'
import { miller } from './miller'
import { radians } from './radians'
import { worldMap, type WorldShape } from './world-map'

type Box = { left: number; right: number; bottom: number; top: number }
type Polygon = readonly (readonly [number, number])[]

export type CountryMapCenter = { x: number; y: number }

// The map's middle longitude, which puts its edges at 169°W, through the Bering Strait.
const middle = radians(11)
// Into [-π, π].
const wrap = (angle: number) => angle - 2 * Math.PI * Math.round(angle / (2 * Math.PI))
// Scale Miller radians into SVG user units so path coordinates stay compact and strokes behave cleanly.
const scale = 100
const round = (value: number) => Math.round(value * 100) / 100

const knownCountries = new Set(Object.keys(alpha2To3))

// Known ISO 3166-1 alpha-2 territories absent from Natural Earth 1:50m polygons, as [lat, lng] degrees, so
// hovering them in a list still anchors their reading card where they sit on the map.
const unmappedCoordinates: Record<string, readonly [number, number]> = {
  AC: [-7.95, -14.36],
  BQ: [12.18, -68.26],
  BV: [-54.42, 3.36],
  CC: [-12.16, 96.87],
  CX: [-10.45, 105.69],
  GF: [3.93, -53.13],
  GI: [36.14, -5.35],
  GP: [16.27, -61.55],
  MQ: [14.64, -61.02],
  RE: [-21.12, 55.54],
  SJ: [77.55, 23.67],
  TA: [-37.11, -12.28],
  TK: [-9.2, -171.85],
  TV: [-7.11, 177.65],
  UM: [19.28, 166.65],
  YT: [-12.83, 45.17],
}

// A ring's signed area in its own longitudes and latitudes; the data winds land negative and holes positive.
const area = ({ points }: WorldShape) => {
  let sum = 0
  for (let index = 0; index < points.length; index += 2) {
    const next = (index + 2) % points.length
    sum += points[index] * points[next + 1] - points[next] * points[index + 1]
  }
  return sum / 2
}

// Whether a ring holds a point, in the ring's own coordinate space.
const holds = ({ points }: WorldShape, x: number, y: number) => {
  let inside = false
  for (let index = 0, last = points.length - 2; index < points.length; last = index, index += 2) {
    const [x1, y1, x2, y2] = [points[last], points[last + 1], points[index], points[index + 1]]
    if (y1 > y !== y2 > y && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)) inside = !inside
  }
  return inside
}

// The turn that brings a shape whose longitudes run on across ±180° to start inside the map, and whether it
// runs past the map's east edge, so it is drawn again a turn back; the SVG clip path trims what falls outside.
const offsets = ({ west, east }: WorldShape) => {
  const offset = 2 * Math.PI * Math.ceil((-Math.PI - (west - middle)) / (2 * Math.PI))
  return east - middle + offset > Math.PI ? [offset, offset - 2 * Math.PI] : [offset]
}

// A box that grows to hold every point given to it.
const box = (): Box => ({ left: Infinity, right: -Infinity, bottom: Infinity, top: -Infinity })
const grow = (into: Box, x: number, y: number) => {
  into.left = Math.min(into.left, x)
  into.right = Math.max(into.right, x)
  into.bottom = Math.min(into.bottom, y)
  into.top = Math.max(into.top, y)
}

// Closed rings as one SVG path on the map's plane (with y down), skipping each ring's closing repeat.
const ringPath = (rings: readonly WorldShape[]) => {
  const segments: string[] = []
  for (const ring of rings) {
    const { points } = ring
    const count =
      points[0] === points.at(-2) && points[1] === points.at(-1) ? points.length / 2 - 1 : points.length / 2
    if (count < 3) continue
    for (const offset of offsets(ring)) {
      let path = ''
      for (let index = 0; index < count; index++) {
        const point = miller(points[2 * index] - middle + offset, points[2 * index + 1])
        path += `${index === 0 ? 'M' : 'L'}${round(point[0] * scale)},${round(-point[1] * scale)}`
      }
      segments.push(`${path}Z`)
    }
  }
  return segments.join('')
}

// Open polylines as one SVG path on the map's plane (with y down).
const linePath = (shapes: readonly WorldShape[]) => {
  const segments: string[] = []
  for (const shape of shapes) {
    const { points } = shape
    if (points.length < 4) continue
    for (const offset of offsets(shape)) {
      let path = ''
      for (let index = 0; index < points.length; index += 2) {
        const point = miller(points[index] - middle + offset, points[index + 1])
        path += `${index === 0 ? 'M' : 'L'}${round(point[0] * scale)},${round(-point[1] * scale)}`
      }
      segments.push(path)
    }
  }
  return segments.join('')
}

const projectRing = ({ points }: WorldShape, offset: number): Polygon => {
  const count =
    points[0] === points.at(-2) && points[1] === points.at(-1) ? points.length / 2 - 1 : points.length / 2
  const vertices: Array<readonly [number, number]> = []
  for (let index = 0; index < count; index++) {
    const point = miller(points[2 * index] - middle + offset, points[2 * index + 1])
    vertices.push([point[0], point[1]])
  }
  return vertices
}

const pointInPolygon = (polygon: Polygon, x: number, y: number) => {
  let inside = false
  for (let index = 0, last = polygon.length - 1; index < polygon.length; last = index++) {
    const [x1, y1] = polygon[last]
    const [x2, y2] = polygon[index]
    if (y1 > y !== y2 > y && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)) inside = !inside
  }
  return inside
}

const segmentDistanceSq = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
  const dx = bx - ax
  const dy = by - ay
  const lengthSq = dx * dx + dy * dy
  const t = lengthSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSq))
  const cx = ax + t * dx
  const cy = ay + t * dy
  return (px - cx) ** 2 + (py - cy) ** 2
}

const edgeDistance = (polygons: readonly Polygon[], x: number, y: number) => {
  let best = Infinity
  for (const polygon of polygons) {
    for (let index = 0, last = polygon.length - 1; index < polygon.length; last = index++) {
      const [ax, ay] = polygon[last]
      const [bx, by] = polygon[index]
      const distance = segmentDistanceSq(x, y, ax, ay, bx, by)
      if (distance < best) best = distance
    }
  }
  return Math.sqrt(best)
}

const insideVisibleCountry = (outer: Polygon, holes: readonly Polygon[], x: number, y: number) =>
  x >= -Math.PI &&
  x <= Math.PI &&
  pointInPolygon(outer, x, y) &&
  !holes.some((hole) => pointInPolygon(hole, x, y))

// Keeps the polygon's area centroid when it sits inside the visible mainland fill (outside holes and within
// the ±π map seam). For concave countries such as Vietnam or Norway, finds the deepest interior point instead.
const interiorPoint = (outer: Polygon, holes: readonly Polygon[]) => {
  let twiceArea = 0
  let sumX = 0
  let sumY = 0
  const bounds = box()
  for (let index = 0; index < outer.length; index++) {
    const [x0, y0] = outer[index]
    const [x1, y1] = outer[(index + 1) % outer.length]
    const cross = x0 * y1 - x1 * y0
    twiceArea += cross
    sumX += (x0 + x1) * cross
    sumY += (y0 + y1) * cross
    grow(bounds, x0, y0)
  }
  const cx = Math.abs(twiceArea) < 1e-9 ? (bounds.left + bounds.right) / 2 : sumX / (3 * twiceArea)
  const cy = Math.abs(twiceArea) < 1e-9 ? (bounds.bottom + bounds.top) / 2 : sumY / (3 * twiceArea)
  const all = [outer, ...holes]
  if (insideVisibleCountry(outer, holes, cx, cy)) {
    return { x: cx, y: cy, clearance: edgeDistance(all, cx, cy) }
  }
  const left = Math.max(-Math.PI, bounds.left)
  const right = Math.min(Math.PI, bounds.right)
  let best: { x: number; y: number; clearance: number } | null = null
  const search = (x0: number, x1: number, y0: number, y1: number, steps: number) => {
    if (x1 <= x0 || y1 <= y0) return
    const dx = (x1 - x0) / steps
    const dy = (y1 - y0) / steps
    for (let ix = 0; ix < steps; ix++) {
      const px = x0 + (ix + 0.5) * dx
      for (let iy = 0; iy < steps; iy++) {
        const py = y0 + (iy + 0.5) * dy
        if (!insideVisibleCountry(outer, holes, px, py)) continue
        const clearance = edgeDistance(all, px, py)
        if (!best || clearance > best.clearance) best = { x: px, y: py, clearance }
      }
    }
  }
  search(left, right, bounds.bottom, bounds.top, 16)
  if (!best) search(left, right, bounds.bottom, bounds.top, 48)
  if (best) {
    const { x: bestX, y: bestY } = best
    const rx = (right - left) / 16
    const ry = (bounds.top - bounds.bottom) / 16
    search(
      Math.max(left, bestX - rx),
      Math.min(right, bestX + rx),
      Math.max(bounds.bottom, bestY - ry),
      Math.min(bounds.top, bestY + ry),
      8,
    )
    return best
  }
  return { x: Math.max(-Math.PI, Math.min(Math.PI, cx)), y: cy, clearance: -1 }
}

const toPercent = (mx: number, my: number, extent: Box): CountryMapCenter => ({
  x: Math.min(100, Math.max(0, ((mx - extent.left) / (extent.right - extent.left)) * 100)),
  y: Math.min(100, Math.max(0, ((extent.top - my) / (extent.top - extent.bottom)) * 100)),
})

// A country's anchor in map percentages (0 to 100 across and down), strictly inside its visible mainland.
const centerOf = (largest: WorldShape, rings: readonly WorldShape[], extent: Box): CountryMapCenter => {
  const holes = rings.filter(
    (ring) => ring !== largest && area(ring) >= 0 && holds(largest, ring.points[0], ring.points[1]),
  )
  let best: { x: number; y: number; clearance: number } | null = null
  for (const offset of offsets(largest)) {
    const candidate = interiorPoint(
      projectRing(largest, offset),
      holes.map((hole) => projectRing(hole, offset)),
    )
    if (!best || candidate.clearance > best.clearance) best = candidate
  }
  const anchor = best ?? { x: 0, y: 0 }
  return toPercent(anchor.x, anchor.y, extent)
}

let built: ReturnType<typeof build> | undefined

// The world on a flat 2D Miller map in SVG user units, built once: all land, each country's fill, outline
// and visible mainland anchor, plus the borders, coastlines and lookup for unmapped ISO territories. The
// extent is the land's, leaving out islands under a degree across, as they draw too small to mark an edge.
export function countryMapGeometry() {
  built ??= build()
  return built
}

function build() {
  const extent = box()
  for (const { points, west, east } of worldMap.land) {
    if (east - west < radians(1)) continue
    for (let index = 0; index < points.length; index += 2) {
      const point = miller(wrap(points[index] - middle), points[index + 1])
      grow(extent, point[0], point[1])
    }
  }
  const countries = new Map<string, { fill: string; outline: string; center: CountryMapCenter }>()
  for (const [code, country] of worldMap.countries) {
    const largest = country.rings.reduce((best, ring) => (area(ring) < area(best) ? ring : best))
    countries.set(code, {
      fill: ringPath(country.rings),
      outline: linePath(country.outlines),
      center: centerOf(largest, country.rings, extent),
    })
  }
  const fallbackCenters = new Map<string, CountryMapCenter>()
  for (const [code, [lat, lng]] of Object.entries(unmappedCoordinates)) {
    const point = miller(wrap(radians(lng) - middle), radians(lat))
    fallbackCenters.set(code, toPercent(point[0], point[1], extent))
  }
  const viewLeft = round(extent.left * scale)
  const viewTop = round(-extent.top * scale)
  const viewWidth = round((extent.right - extent.left) * scale)
  const viewHeight = round((extent.top - extent.bottom) * scale)
  return {
    viewBox: `${viewLeft} ${viewTop} ${viewWidth} ${viewHeight}`,
    clipRect: {
      x: round(-Math.PI * scale),
      y: viewTop - 10,
      width: round(2 * Math.PI * scale),
      height: viewHeight + 20,
    },
    land: ringPath(worldMap.land),
    borders: linePath(worldMap.borders),
    coastlines: linePath(worldMap.coastlines),
    countries,
    // Anchor for any supported ISO country, including territories absent from Natural Earth's polygons;
    // returns undefined for Unknown / invalid codes so they never open a reading card on the map.
    center: (code: string): CountryMapCenter | undefined => {
      const normalized = code.trim().toUpperCase()
      const mapped = countries.get(normalized)?.center ?? fallbackCenters.get(normalized)
      if (mapped) return mapped
      return knownCountries.has(normalized) ? { x: 50, y: 50 } : undefined
    },
  }
}
