// Picks an item in proportion to its weight; value is a random number in [0, 1).
export function weightedPick<T>(items: readonly T[], weight: (item: T) => number, value: number): T {
  let remaining = value * items.reduce((sum, item) => sum + weight(item), 0)
  for (const item of items) {
    remaining -= weight(item)
    if (remaining < 0) return item
  }
  return items[items.length - 1]
}
