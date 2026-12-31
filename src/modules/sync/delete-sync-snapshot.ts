import { syncSnapshotStore } from './sync-snapshot-store'

export async function deleteSyncSnapshot(key: string) {
  await syncSnapshotStore('readwrite', (store) => store.delete(key))
}
