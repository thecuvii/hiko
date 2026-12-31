// The slope at each point of a monotone cubic through the points, so the curve never overshoots between them.
export function monotoneTangents(points: ReadonlyArray<readonly [number, number]>) {
  const slopes = points.slice(1).map(([x, y], index) => (y - points[index][1]) / (x - points[index][0]))
  return points.map((_, index) => {
    const before = slopes[index - 1]
    const after = slopes[index]
    if (before === undefined) return after ?? 0
    if (after === undefined) return before
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  })
}
