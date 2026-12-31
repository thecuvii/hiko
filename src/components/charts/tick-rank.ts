// Which time labels stay at each width: the first and the last always (0), then a stride's worth more as room
// allows (1, then 2 at half the stride, so the extra labels fall between the others); null drops the label.
export function tickRank(index: number, count: number) {
  if (index === 0 || index === count - 1) return 0
  const clear = (stride: number) => index % stride === 0 && count - 1 - index >= stride
  const half = Math.ceil(count / 8)
  return clear(half * 2) ? 1 : clear(half) ? 2 : null
}
