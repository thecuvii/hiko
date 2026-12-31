import type { SyncPage } from './sync-page'

// Bump whenever what a sync page carries changes shape; snapshots of another version are read from scratch.
export const syncSnapshotVersion = 2

// What an organization's store knew after a complete read, as one first read would carry it.
export type SyncSnapshot = { version: number; zone: string; page: SyncPage }
