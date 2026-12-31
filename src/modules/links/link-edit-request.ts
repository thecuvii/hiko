import type { LinkChange } from './change-links'
import type { LinkRecord } from './link.schema'
import { normalizeTags } from './normalize-tags'

// Tags added to or removed from several links, or one expiry for all of them; null clears it.
export type LinkEdit =
  | { action: 'tag' | 'untag'; tags: string[] }
  | { action: 'expire'; expiresAt: number | null }

// Compose edits against the reviewed snapshot, then write each link once with its captured version.
export const linkEditRequest = (records: readonly LinkRecord[], changes: readonly LinkEdit[]): LinkChange => {
  const edits = records.flatMap((record) => {
    let tags = record.tags
    let expiresAt = record.expiresAt
    for (const change of changes) {
      if (change.action === 'expire') expiresAt = change.expiresAt
      else {
        const labels = normalizeTags(change.tags)
        tags = normalizeTags(
          change.action === 'tag' ? [...tags, ...labels] : tags.filter((tag) => !labels.includes(tag)),
        ).sort()
      }
    }
    return expiresAt === record.expiresAt &&
      tags.length === record.tags.length &&
      tags.every((tag, index) => tag === record.tags[index])
      ? []
      : [{ id: record.id, version: record.version, tags, expiresAt, archivedAt: record.archivedAt }]
  })
  return { ids: edits.map((edit) => edit.id), action: 'edit', edits }
}
