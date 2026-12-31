import { createCollection, type SyncConfig } from '@tanstack/db'

type SyncParams<T extends object> = Parameters<SyncConfig<T, string>['sync']>[0]

// A collection only the server's changes write to. It never collects garbage, so its one sync run lasts as
// long as the organization store that owns it.
export function createFeed<T extends object>(id: string, getKey: (item: T) => string) {
  let sync: SyncParams<T> | undefined
  // The rows as the server sent them, without the collection's virtual fields.
  const rows = new Map<string, T>()
  const collection = createCollection<T, string>({
    id,
    getKey,
    gcTime: 0,
    startSync: true,
    sync: {
      rowUpdateMode: 'full',
      sync: (params) => {
        sync = params
        return () => {
          sync = undefined
        }
      },
    },
  })
  // Reports whether anything changed.
  const write = (items: readonly T[], removed: readonly string[] = []) => {
    if (!sync) return false
    // Unchanged rows keep their object, so readers only re-render on real changes.
    const changed = items.filter((item) => {
      const current = rows.get(getKey(item))
      return !current || JSON.stringify(current) !== JSON.stringify(item)
    })
    const gone = removed.filter((key) => rows.has(key))
    if (!changed.length && !gone.length) return false
    sync.begin()
    for (const item of changed) {
      const key = getKey(item)
      sync.write({ type: rows.has(key) ? 'update' : 'insert', value: item })
      rows.set(key, item)
    }
    for (const key of gone) {
      sync.write({ type: 'delete', key })
      rows.delete(key)
    }
    sync.commit()
    return true
  }
  return {
    collection,
    rows: () => [...rows.values()],
    upsert: write,
    // The whole set: anything the server no longer lists goes.
    replace: (items: readonly T[]) => {
      const keys = new Set(items.map(getKey))
      return write(
        items,
        [...rows.keys()].filter((key) => !keys.has(key)),
      )
    },
    markReady: () => sync?.markReady(),
  }
}
