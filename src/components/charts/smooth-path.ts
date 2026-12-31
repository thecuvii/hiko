import { monotoneTangents } from './monotone-tangents'

// A smooth path through the points that never overshoots between them (monotone cubic), so a flat day
// never reads as a dip.
export function smoothPath(points: ReadonlyArray<readonly [number, number]>) {
  const tangents = monotoneTangents(points)
  return points
    .map(([x, y], index) => {
      if (index === 0) return `M${x},${y}`
      const [px, py] = points[index - 1]
      const third = (x - px) / 3
      return `C${px + third},${py + tangents[index - 1] * third} ${x - third},${y - tangents[index] * third} ${x},${y}`
    })
    .join(' ')
}
