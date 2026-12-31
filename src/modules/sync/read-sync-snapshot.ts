import { syncSnapshotVersion, type SyncSnapshot } from './sync-snapshot'
import { syncSnapshotStore } from './sync-snapshot-store'

// The snapshot stored for a person in an organization, if it has the current shape.
export async function readSyncSnapshot(key: string) {
  const value = await syncSnapshotStore<SyncSnapshot | undefined>('readonly', (store) => store.get(key))
  return value?.version === syncSnapshotVersion ? value : undefined
}
