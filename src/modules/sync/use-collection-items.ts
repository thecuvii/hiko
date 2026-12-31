import { useCallback, useRef, useSyncExternalStore } from 'react'
import type { Collection } from '@tanstack/db'

// The rows among these keys, in their order; keys without a row are skipped. The list keeps its identity
// until one of its rows changes, so unrelated changes never re-render.
export function useCollectionItems<T extends object>(
  collection: Collection<T, string>,
  keys: readonly string[],
): T[] {
  const last = useRef<T[]>([])
  const subscribe = useCallback(
    (listener: () => void) => {
      // Explicitly without initial state, which counts existing rows as seen so their deletions are reported.
      const subscription = collection.subscribeChanges(listener, { includeInitialState: false })
      return () => subscription.unsubscribe()
    },
    [collection],
  )
  const read = useCallback(() => {
    const items = keys.flatMap((key) => collection.get(key) ?? [])
    const previous = last.current
    if (items.length === previous.length && items.every((item, index) => item === previous[index]))
      return previous
    last.current = items
    return items
  }, [collection, keys])
  return useSyncExternalStore(subscribe, read, read)
}
