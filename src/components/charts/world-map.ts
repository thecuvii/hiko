import { decodeWorldMapNumbers } from './decode-world-map-numbers'
import { joinWorldRing } from './join-world-ring'
import { subdivided } from './subdivided'
import data from './world-map.data.json'

// A polyline or closed ring as [lng, lat] radian pairs whose longitudes run on across ±180°, with its
// westmost and eastmost longitude.
export type WorldShape = {
  points: Float64Array
  west: number
  east: number
}

export type WorldCountry = {
  rings: readonly WorldShape[]
  // Its coastlines and borders.
  outlines: readonly WorldShape[]
}

// The data's hundredths of a degree.
const precision = 100

const shapeOf = (points: Float64Array): WorldShape => {
  let west = Infinity
  let east = -Infinity
  for (let index = 0; index < points.length; index += 2) {
    west = Math.min(west, points[index])
    east = Math.max(east, points[index])
  }
  return { points, west, east }
}

// Each arc's runs as degree pairs: `path` whole, for closing polygons, and `lines` with more than one point.
const arcs = data.arcs.map((arc) => {
  const runs = arc.split(' ').map((run) => {
    const numbers = decodeWorldMapNumbers(run, 2)
    return Array.from({ length: numbers.length / 2 }, (_, index): [number, number] => [
      numbers[2 * index] / precision,
      numbers[2 * index + 1] / precision,
    ])
  })
  return {
    path: runs.flat(),
    lines: runs.filter((run) => run.length > 1).map((run) => shapeOf(subdivided(run))),
  }
})
const paths = arcs.map(({ path }) => path)
const ringOf = (text: string) => decodeWorldMapNumbers(text, 1)
const shapeOfRing = (ring: readonly number[]) => shapeOf(subdivided(joinWorldRing(ring, paths)))

// The world from Natural Earth's 1:50m countries (world-atlas 2.0.2), prepared once: arcs simplified at
// 0.15°, unwrapped across ±180° and quantized to hundredths of a degree, coastlines (arcs one country owns)
// before borders (arcs two share), split where the data cuts land along the antimeridian or closes
// Antarctica along the pole. Every polygon is land and each country is keyed by ISO 3166-1 alpha-2 code,
// its rings as arc indices with ~index walking an arc backward. Places without a code are land only, and
// `land` holds every country's rings and theirs.
// Antarctica is left out with its arcs: no clicks come from it, and it would only stretch the map.
export const worldMap = (() => {
  const land: WorldShape[] = []
  const countries = new Map<string, WorldCountry>()
  // An arc's index, whichever way a ring walks it.
  const arcIndex = (arc: number) => (arc < 0 ? ~arc : arc)
  const left = new Set(data.countries.AQ.rings.flatMap(ringOf).map(arcIndex))
  for (const [code, country] of Object.entries(data.countries)) {
    if (code === 'AQ') continue
    const rings = country.rings.map(ringOf)
    const shapes = rings.map(shapeOfRing)
    land.push(...shapes)
    const outlines = [...new Set(rings.flat().map(arcIndex))].flatMap((index) => arcs[index].lines)
    countries.set(code, { rings: shapes, outlines })
  }
  const places = data.places.map((ring) => shapeOfRing(ringOf(ring)))
  land.push(...places)
  const lines = arcs.map((arc, index) => (left.has(index) ? [] : arc.lines))
  return {
    land,
    places,
    coastlines: lines.slice(0, data.coastlines).flat(),
    borders: lines.slice(data.coastlines).flat(),
    countries,
  }
})()
