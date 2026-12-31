import { useCallback, useLayoutEffect, useRef } from 'react'

// Calls back once calls have paused for the given time; a newer call replaces a pending one.
export function useDebouncedCallback<A extends unknown[]>(callback: (...args: A) => void, ms: number) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const latest = useRef(callback)
  useLayoutEffect(() => {
    latest.current = callback
  }, [callback])
  const cancel = useCallback(() => {
    clearTimeout(timer.current)
    timer.current = undefined
  }, [])
  useLayoutEffect(() => cancel, [cancel, ms])
  const schedule = useCallback(
    (...args: A) => {
      cancel()
      timer.current = setTimeout(() => {
        timer.current = undefined
        latest.current(...args)
      }, ms)
    },
    [cancel, ms],
  )
  return { schedule, cancel }
}
