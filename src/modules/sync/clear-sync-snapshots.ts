import { syncSnapshotStore } from './sync-snapshot-store'

// Identity changes and lost access leave no organization's records in this browser.
export async function clearSyncSnapshots() {
  await syncSnapshotStore('readwrite', (store) => store.clear())
}
