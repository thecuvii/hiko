import type { fetchSyncChanges } from './fetch-sync-changes'

// What one read of an organization's changes carries; entity types derive from it.
export type SyncPage = Awaited<ReturnType<typeof fetchSyncChanges>>
