import { monotoneTangents } from './monotone-tangents'

// Charts read the same memoized points many times a frame, so each array's tangents are worked out once.
const tangentsOf = new WeakMap<ReadonlyArray<readonly [number, number]>, number[]>()

// Where smoothPath's curve through the points passes at x. Its control points sit a third of the way along each
// segment, so x moves linearly with the curve's parameter and y follows the cubic. Points run left to right.
export function smoothPathValue(points: ReadonlyArray<readonly [number, number]>, x: number) {
  if (points.length === 0) return 0
  const next = points.findIndex(([at]) => at >= x)
  if (next <= 0) return points[next === 0 ? 0 : points.length - 1][1]
  let tangents = tangentsOf.get(points)
  if (!tangents) {
    tangents = monotoneTangents(points)
    tangentsOf.set(points, tangents)
  }
  const [px, py] = points[next - 1]
  const [nx, ny] = points[next]
  const third = (nx - px) / 3
  const t = (x - px) / (nx - px)
  const c1 = py + tangents[next - 1] * third
  const c2 = ny - tangents[next] * third
  const u = 1 - t
  return u * u * u * py + 3 * u * u * t * c1 + 3 * u * t * t * c2 + t * t * t * ny
}
