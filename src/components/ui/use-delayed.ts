import { useState, useSyncExternalStore } from 'react'
import { abortableDelay } from './abortable-delay'

const delay = (ms: number) => {
  let passed = false
  return {
    subscribe: (notify: () => void) => {
      const controller = new AbortController()
      abortableDelay(ms, controller.signal).then(
        () => {
          passed = true
          notify()
        },
        () => {},
      )
      return () => controller.abort()
    },
    read: () => passed,
  }
}

// True once the caller has stayed mounted for the given time, so brief work never flashes an indicator.
export function useDelayed(ms: number) {
  const [timer] = useState(() => delay(ms))
  return useSyncExternalStore(timer.subscribe, timer.read, () => false)
}
