import { Effect } from 'effect'
import { assert } from '@/server/assert'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from './link.repository.server'
import type { LinkWrite } from './link.repository.server'
import type { LinkRecord } from './link.schema'
import { normalizeTags } from './normalize-tags'
import { bulkLinkDestinations } from './bulk-link-destinations.server'
import type { LinkDestinationChange } from './link-destination-change'
import type { LinkBulkEdit } from './link-bulk-edit'

export type BulkAction =
  | 'archive'
  | 'restore'
  | 'tag'
  | 'untag'
  | 'expire'
  | 'delete'
  | 'destination'
  | 'edit'
type BulkOutcome =
  | { id: string; ok: true; item: LinkRecord | null; changed: boolean; revert: LinkBulkEdit | null }
  | { id: string; ok: false; error: string }

const sameTags = (left: readonly string[], right: readonly string[]) =>
  left.length === right.length && left.every((tag, index) => tag === right[index])
const validTime = (value: number | null) => value === null || (Number.isSafeInteger(value) && value > 0)

// The next state of a link for one action, or null when nothing changes.
const next = (
  record: LinkRecord,
  action: Exclude<BulkAction, 'delete' | 'destination'>,
  tags: string[],
  expiresAt: number | null,
  edit?: LinkBulkEdit,
): { write: LinkWrite; action: string; changes?: string[] } | null => {
  const base = { ...record, updatedAt: Date.now() }
  if (action === 'edit' && edit) {
    const updated = {
      ...base,
      tags: normalizeTags(edit.tags).sort(),
      expiresAt: edit.expiresAt,
      archivedAt: edit.archivedAt,
    }
    const changes = [
      ...(!sameTags(updated.tags, record.tags) ? ['tags'] : []),
      ...(updated.expiresAt !== record.expiresAt ? ['expiresAt'] : []),
      ...(updated.archivedAt !== record.archivedAt ? ['archivedAt'] : []),
    ]
    return !changes.length
      ? null
      : {
          write: updated,
          action:
            changes.length === 1 && changes[0] === 'archivedAt'
              ? updated.archivedAt === null
                ? 'link.restored'
                : 'link.archived'
              : 'link.updated',
          changes,
        }
  }
  if (action === 'archive')
    return record.archivedAt === null
      ? { write: { ...base, archivedAt: Date.now() }, action: 'link.archived' }
      : null
  if (action === 'restore')
    return record.archivedAt !== null
      ? { write: { ...base, archivedAt: null }, action: 'link.restored' }
      : null
  if (action === 'expire')
    return record.expiresAt === expiresAt
      ? null
      : { write: { ...base, expiresAt }, action: 'link.updated', changes: ['expiresAt'] }
  const updated = normalizeTags(
    action === 'tag' ? [...record.tags, ...tags] : record.tags.filter((tag) => !tags.includes(tag)),
  ).sort()
  return sameTags(updated, record.tags)
    ? null
    : { write: { ...base, tags: updated }, action: 'link.updated', changes: ['tags'] }
}

// Tag and untag take tags; expire takes the new expiry, where null clears it.
export const bulkLinks = (
  ids: readonly string[],
  action: BulkAction,
  tags: readonly string[] = [],
  expiresAt?: number | null,
  destinations?: readonly LinkDestinationChange[],
  edits?: readonly LinkBulkEdit[],
) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:write')
    yield* assert(ids.length > 0 && ids.length <= 100, 'BATCH_LIMIT', 'Choose between 1 and 100 links.')
    if (action === 'destination') {
      const selected = new Set(ids)
      yield* assert(
        destinations !== undefined &&
          destinations.length === ids.length &&
          destinations.every((edit) => selected.has(edit.id)),
        'INVALID_DESTINATIONS',
        'Provide a destination and version for every selected link.',
      )
      return (yield* bulkLinkDestinations(destinations ?? [])).map((outcome): BulkOutcome =>
        outcome.ok ? { ...outcome, revert: null } : outcome,
      )
    }
    const labels = normalizeTags(tags)
    yield* assert(
      !['tag', 'untag'].includes(action) || (labels.length > 0 && labels.length <= 20),
      'INVALID_TAGS',
      'Choose between 1 and 20 tags.',
    )
    yield* assert(action !== 'expire' || expiresAt !== undefined, 'INVALID_EXPIRY', 'Choose an expiry.')
    const repo = yield* LinkRepository
    const selected = new Set(ids)
    const unique = [...selected]
    yield* assert(
      action !== 'edit' ||
        (edits !== undefined &&
          edits.length === unique.length &&
          new Set(edits.map((edit) => edit.id)).size === unique.length &&
          edits.every((edit) => selected.has(edit.id))),
      'INVALID_EDITS',
      'Provide a state and version for every selected link.',
    )
    if (action === 'delete') {
      const removed = new Set(yield* repo.removeMany(actor.organizationId, unique, actor))
      return unique.map((id): BulkOutcome =>
        removed.has(id)
          ? { id, ok: true, item: null, changed: true, revert: null }
          : { id, ok: false, error: 'Link not found.' },
      )
    }
    const records = new Map(
      (yield* repo.getMany(actor.organizationId, unique)).map((record) => [record.id, record]),
    )
    const requested = new Map(edits?.map((edit) => [edit.id, edit]))
    const errors = new Map<string, string>()
    const changes = unique.flatMap((id) => {
      const record = records.get(id)
      const edit = requested.get(id)
      if (action === 'edit' && edit && record) {
        const error =
          !Number.isSafeInteger(edit.version) || edit.version < 1
            ? 'A link version is required.'
            : record.version !== edit.version
              ? 'Someone else changed this link. Load the latest version before saving.'
              : !validTime(edit.archivedAt) || !validTime(edit.expiresAt)
                ? 'Choose a valid expiry and archive time.'
                : null
        if (error) {
          errors.set(id, error)
          return []
        }
      }
      const change = record && next(record, action, labels, expiresAt ?? null, edit)
      if (
        change &&
        (change.write.tags.length > 20 || change.write.tags.some((tag) => !tag.length || tag.length > 32))
      ) {
        errors.set(id, 'A link can have up to 20 tags, each up to 32 characters.')
        return []
      }
      return record && change
        ? [
            {
              record: change.write,
              audit: {
                actor,
                action: change.action,
                details: change.changes ? { changes: change.changes } : {},
              },
              version: record.version,
            },
          ]
        : []
    })
    const written = new Map(
      (yield* repo.writeMany(changes)).map((outcome, index) => [changes[index]?.record.id, outcome]),
    )
    return unique.map((id): BulkOutcome => {
      const record = records.get(id)
      if (!record) return { id, ok: false, error: 'Link not found.' }
      const error = errors.get(id)
      if (error) return { id, ok: false, error }
      const outcome = written.get(id)
      // Links already in the requested state keep their version and history.
      if (!outcome) return { id, ok: true, item: record, changed: false, revert: null }
      return outcome.ok
        ? {
            id,
            ok: true,
            item: outcome.item,
            changed: true,
            revert: {
              id,
              version: outcome.item.version,
              tags: record.tags,
              expiresAt: record.expiresAt,
              archivedAt: record.archivedAt,
            },
          }
        : { id, ok: false, error: outcome.error.message }
    })
  })
