import { syncSnapshotVersion, type SyncSnapshot } from './sync-snapshot'
import { syncSnapshotStore } from './sync-snapshot-store'

// A snapshot that cannot be stored only costs the next visit a full read.
export async function writeSyncSnapshot(key: string, snapshot: Omit<SyncSnapshot, 'version'>) {
  await syncSnapshotStore('readwrite', (store) =>
    store.put({ ...snapshot, version: syncSnapshotVersion }, key),
  )
}
