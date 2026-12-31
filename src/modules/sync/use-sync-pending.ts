import { useSyncExternalStore } from 'react'
import { useOrganizationStore } from './use-organization-store'

// Whether the organization's first sync is still running. Readers re-render only when that changes, not on
// every read.
export function useSyncPending() {
  const { status } = useOrganizationStore()
  const pending = () => {
    const { ready, error } = status.get()
    return !ready && !error
  }
  return useSyncExternalStore(status.subscribe, pending, pending)
}
