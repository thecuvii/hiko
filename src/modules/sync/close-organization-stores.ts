import { clearSyncSnapshots } from './clear-sync-snapshots'
import { organizationStores } from './organization-stores'

// Identity changes must not leave another person's records, snapshots or sockets behind. The stores stay listed
// for the pages still mounted until navigation replaces them; opening an organization again starts a fresh store.
export function closeOrganizationStores() {
  for (const store of organizationStores.values()) store.dispose()
  void clearSyncSnapshots()
}
