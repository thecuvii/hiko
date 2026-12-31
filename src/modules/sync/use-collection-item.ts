import { useMemo } from 'react'
import type { Collection } from '@tanstack/db'
import { useCollectionItems } from './use-collection-items'

// One row by key.
export function useCollectionItem<T extends object>(
  collection: Collection<T, string>,
  key: string | undefined,
): T | undefined {
  const keys = useMemo(() => (key === undefined ? [] : [key]), [key])
  return useCollectionItems(collection, keys)[0]
}
