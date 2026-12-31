import { mix } from './mix'
import { radians } from './radians'

// Degree pairs as [lng, lat] radian pairs, split into steps of at most `step` degrees so long edges follow the
// projection's curve.
export const subdivided = (points: ReadonlyArray<readonly [number, number]>, step = 2) => {
  const values: number[] = []
  points.forEach(([lng, lat], index) => {
    const previous = points[index - 1]
    const steps = previous
      ? Math.ceil(Math.max(Math.abs(lng - previous[0]), Math.abs(lat - previous[1])) / step)
      : 1
    for (let part = 1; part <= steps; part++) {
      const t = part / steps
      const from = previous ?? [lng, lat]
      values.push(mix(from[0], lng, t), mix(from[1], lat, t))
    }
  })
  return Float64Array.from(values, radians)
}
