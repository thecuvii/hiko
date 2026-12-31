const storeName = 'snapshots'
let opening: Promise<IDBDatabase | undefined> | undefined

const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('hiko-sync', 1)
    request.onupgradeneeded = () => request.result.createObjectStore(storeName)
    request.onsuccess = () => {
      // The browser may close the connection, such as when clearing site data; the next call opens it again.
      request.result.onclose = () => (opening = undefined)
      resolve(request.result)
    }
    request.onerror = () => reject(request.error)
  })

// Runs one request against the snapshot store, best effort: where IndexedDB is missing or refused, reads find
// nothing and writes keep nothing.
export async function syncSnapshotStore<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T | undefined> {
  // A refused open is not kept, so a later call tries again.
  opening ??= open().catch(() => (opening = undefined))
  const database = await opening
  if (!database) return undefined
  return new Promise<T | undefined>((resolve) => {
    try {
      const request = run(database.transaction(storeName, mode).objectStore(storeName))
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => resolve(undefined)
    } catch {
      resolve(undefined)
    }
  })
}
