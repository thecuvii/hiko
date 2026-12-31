import { useMemo } from 'react'
import type { Collection } from '@tanstack/db'
import { useLiveQuery } from '@tanstack/react-db'
import type { SyncEntity } from './sync-entities'
import { useSyncListState } from './use-sync-list-state'

// A whole synced set in one order, with the state list views show around it.
export function useSyncedList<T extends { id: string }>(
  collection: Collection<T, string>,
  entity: SyncEntity,
  order: (item: T) => string | number,
  direction: 'asc' | 'desc' = 'asc',
) {
  const { data } = useLiveQuery({ query: (q) => q.from({ row: collection }) })
  const items = useMemo((): T[] => {
    const sign = direction === 'asc' ? 1 : -1
    return [...data].sort((one: T, other: T) => {
      const a = order(one)
      const b = order(other)
      return a < b ? -sign : a > b ? sign : 0
    })
  }, [data, order, direction])
  const ids = useMemo(() => items.map((item) => item.id), [items])
  return { ids, items, ...useSyncListState(entity) }
}
