import type { LinkRecord } from './link.schema'

// Example links never redirect, whatever their other fields say.
export const linkState = (link: Pick<LinkRecord, 'archivedAt' | 'expiresAt' | 'example'>, now: number) =>
  link.example
    ? 'example'
    : link.archivedAt !== null
      ? 'archived'
      : link.expiresAt !== null && link.expiresAt <= now
        ? 'expired'
        : 'active'
