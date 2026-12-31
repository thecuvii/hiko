import { useContext, useSyncExternalStore } from 'react'
import { renderTimeContext } from './render-time-context'

type Clock = { now: number; subscribe: (listener: () => void) => () => void }
const clocks = new Map<number, Clock>()
const clock = (interval: number) => {
  const existing = clocks.get(interval)
  if (existing) return existing
  const listeners = new Set<() => void>()
  let timer: ReturnType<typeof setInterval> | undefined
  const created: Clock = {
    now: Date.now(),
    // Stable per interval, so React never resubscribes on render.
    subscribe: (listener) => {
      listeners.add(listener)
      if (!timer) {
        // Catch up after the clock sat idle.
        created.now = Date.now()
        timer = setInterval(() => {
          created.now = Date.now()
          listeners.forEach((notify) => notify())
        }, interval)
      }
      return () => {
        listeners.delete(listener)
        if (listeners.size === 0) {
          clearInterval(timer)
          timer = undefined
        }
      }
    },
  }
  clocks.set(interval, created)
  return created
}

// A shared clock per interval that ticks only while something reads it.
export function useNow(interval = 30_000) {
  const renderedAt = useContext(renderTimeContext)
  const current = clock(interval)
  return useSyncExternalStore(
    current.subscribe,
    () => current.now,
    () => renderedAt ?? current.now,
  )
}
