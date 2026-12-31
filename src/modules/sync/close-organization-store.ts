import { deleteSyncSnapshot } from './delete-sync-snapshot'
import { organizationStores } from './organization-stores'

// Closes one organization's store for the captured user and deletes its local snapshot after leaving or
// deleting that organization. Never disposes or deletes a store opened by another signed-in account.
export function closeOrganizationStore(organizationId: string, userId?: string) {
  const store = organizationStores.get(organizationId)
  const snapshotKey = userId ? `${userId}/${organizationId}` : store?.snapshotKey
  if (store && (!userId || store.snapshotKey === snapshotKey)) store.dispose()
  if (snapshotKey) void deleteSyncSnapshot(snapshotKey)
}
