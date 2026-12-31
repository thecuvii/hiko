import { useOrganizationStore } from '@/modules/sync/use-organization-store'
import { useSyncStatus } from '@/modules/sync/use-sync-status'
import { useHasExamples } from './use-has-examples'

// The shell's optional metadata can retry without making unrelated pages fail.
export function useWorkspaceData() {
  const { sync } = useOrganizationStore()
  const { ready, error } = useSyncStatus()
  return {
    hasExamples: useHasExamples(),
    available: ready,
    pending: !ready && !error,
    failed: !ready && !!error,
    retry: () => void sync(),
  }
}
