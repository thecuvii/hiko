import { useSyncExternalStore } from 'react'
import { useOrganizationStore } from './use-organization-store'

export function useSyncStatus() {
  const { status } = useOrganizationStore()
  return useSyncExternalStore(status.subscribe, status.get, status.get)
}
