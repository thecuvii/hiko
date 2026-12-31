import { useState } from 'react'

type Row<T> = { key: string; item: T }

// Identical visits in one response get a running number, so each keeps its own key.
const keyed = <T>(items: readonly T[], keyOf: (item: T) => string): Array<Row<T>> => {
  const seen = new Map<string, number>()
  return items.map((item) => {
    const base = keyOf(item)
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    return { key: `${base}#${count}`, item }
  })
}

// A live list, newest first, whose rows never move on their own. The first response fills it; later ones
// only collect rows newer than any seen as waiting, which show() puts at the top when someone asks, dropping
// the oldest past the limit. Late arrivals older than the top wait for the next visit to the page.
export function useArrivingRows<T extends { at: number }>(
  items: readonly T[] | undefined,
  keyOf: (item: T) => string,
  limit: number,
) {
  const [state, setState] = useState(() => ({
    source: items,
    rows: keyed(items ?? [], keyOf).slice(0, limit),
    waiting: Array<Row<T>>(),
  }))
  // Adjusts the list when a new response arrives, during render rather than in an effect.
  if (items !== state.source) {
    const known = new Set([...state.waiting, ...state.rows].map((row) => row.key))
    const top = (state.waiting[0] ?? state.rows[0])?.item.at ?? Number.NEGATIVE_INFINITY
    const arrived = keyed(items ?? [], keyOf).filter((row) => !known.has(row.key) && row.item.at >= top)
    setState(
      state.rows.length === 0
        ? { source: items, rows: arrived.slice(0, limit), waiting: [] }
        : { source: items, rows: state.rows, waiting: [...arrived, ...state.waiting].slice(0, limit) },
    )
  }
  return {
    rows: state.rows,
    waiting: state.waiting.length,
    show: () =>
      setState((current) => ({
        ...current,
        rows: [...current.waiting, ...current.rows].slice(0, limit),
        waiting: [],
      })),
  }
}
