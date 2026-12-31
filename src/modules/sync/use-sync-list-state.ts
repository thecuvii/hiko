import { useOrganizationStore } from './use-organization-store'
import { useSyncStatus } from './use-sync-status'
import type { SyncEntity } from './sync-entities'

const denied = new Error('You do not have permission to see this.')

// How a synced list reads before and after the organization's first sync, in the shape list views expect.
export function useSyncListState(entity: SyncEntity) {
  const { sync } = useOrganizationStore()
  const status = useSyncStatus()
  const pending = !status.ready && !status.error
  return {
    isPending: pending,
    error: status.denied.has(entity) ? denied : status.ready ? null : status.error,
    isFetching: pending,
    refetch: sync,
  }
}
