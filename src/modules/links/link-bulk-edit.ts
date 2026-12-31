import type { LinkRecord } from './link.schema'

// The bulk-owned state of one link, guarded by the version it was read from.
export type LinkBulkEdit = Pick<LinkRecord, 'id' | 'version' | 'tags' | 'expiresAt' | 'archivedAt'>
