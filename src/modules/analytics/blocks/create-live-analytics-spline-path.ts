// Fritsch-Carlson interpolation adapted from Liveline 0.0.7; see ./liveline-license.md.
export function createLiveAnalyticsSplinePath(pts: ReadonlyArray<readonly [number, number]>) {
  if (pts.length === 0) return ''
  const path = [`M ${pts[0][0]} ${pts[0][1]}`]
  if (pts.length === 1) return path[0]
  if (pts.length === 2) return `${path[0]} L ${pts[1][0]} ${pts[1][1]}`

  const n = pts.length
  const delta: number[] = new Array(n - 1)
  const h: number[] = new Array(n - 1)
  for (let i = 0; i < n - 1; i++) {
    h[i] = pts[i + 1][0] - pts[i][0]
    delta[i] = h[i] === 0 ? 0 : (pts[i + 1][1] - pts[i][1]) / h[i]
  }

  const m: number[] = new Array(n)
  m[0] = delta[0]
  m[n - 1] = delta[n - 2]
  for (let i = 1; i < n - 1; i++) {
    m[i] = delta[i - 1] * delta[i] <= 0 ? 0 : (delta[i - 1] + delta[i]) / 2
  }

  for (let i = 0; i < n - 1; i++) {
    if (delta[i] === 0) {
      m[i] = 0
      m[i + 1] = 0
    } else {
      const alpha = m[i] / delta[i]
      const beta = m[i + 1] / delta[i]
      const s2 = alpha * alpha + beta * beta
      if (s2 > 9) {
        const s = 3 / Math.sqrt(s2)
        m[i] = s * alpha * delta[i]
        m[i + 1] = s * beta * delta[i]
      }
    }
  }

  for (let i = 0; i < n - 1; i++) {
    const hi = h[i]
    path.push(
      `C ${pts[i][0] + hi / 3} ${pts[i][1] + (m[i] * hi) / 3} ${pts[i + 1][0] - hi / 3} ${pts[i + 1][1] - (m[i + 1] * hi) / 3} ${pts[i + 1][0]} ${pts[i + 1][1]}`,
    )
  }
  return path.join(' ')
}
