import type { LinkDraft } from './link-draft'
import type { LinkNode } from './link-node'
import { nextRouteHistoryOperation } from './next-route-history-operation'

const routeFields = ['destination', 'ios', 'android', 'geo', 'expiresAt', 'preview', 'workflow'] as const
const linkFields = ['domainId', 'slug', 'title', 'tags', 'note'] as const
type RouteDraft = Pick<LinkDraft, (typeof routeFields)[number]>
type SafeDraft = Omit<LinkDraft, 'password' | 'passwordProtected' | 'removePassword'>
type Snapshot =
  | { scope: 'route'; draft: RouteDraft; added: LinkNode[]; operation: number }
  | { scope: 'link'; draft: SafeDraft; added: LinkNode[]; operation: number }
export type LinkDraftHistory = {
  scope: 'link' | 'route'
  draft: LinkDraft
  added: LinkNode[]
  past: Snapshot[]
  future: Snapshot[]
  batch: { key: string; at: number; structural: boolean } | null
}

// Password values and password operations never enter history. Undo keeps the current password edit.
const snapshot = (
  draft: LinkDraft,
  added: LinkNode[],
  scope: LinkDraftHistory['scope'],
  operation = 0,
): Snapshot => {
  const { password: _password, passwordProtected: _protected, removePassword: _removed, ...safe } = draft
  const { destination, ios, android, geo, expiresAt, preview, workflow } = safe
  const pending = added.filter((node) => node !== 'password')
  return scope === 'route'
    ? structuredClone({
        scope,
        operation,
        draft: { destination, ios, android, geo, expiresAt, preview, workflow },
        added: pending,
      })
    : structuredClone({ scope, draft: safe, added: pending, operation })
}
const restored = (current: LinkDraft, saved: Snapshot): LinkDraft => ({
  ...current,
  ...structuredClone(saved.draft),
})
// Draft history stays in memory. Password operations are deliberately excluded from replay.
export function linkDraftHistory<Current extends LinkDraftHistory>(
  current: Current,
  operation: { draft: LinkDraft; added?: LinkNode[] } | 'undo' | 'redo',
): Current {
  if (operation === 'undo') {
    const previous = current.past.at(-1)
    if (!previous) return current
    return {
      ...current,
      draft: restored(current.draft, previous),
      added: [...previous.added, ...current.added.filter((node) => node === 'password')],
      past: current.past.slice(0, -1),
      future: [
        snapshot(current.draft, current.added, current.scope, previous.operation),
        ...current.future,
      ].slice(0, 80),
      batch: null,
    }
  }
  if (operation === 'redo') {
    const next = current.future[0]
    if (!next) return current
    return {
      ...current,
      draft: restored(current.draft, next),
      added: [...next.added, ...current.added.filter((node) => node === 'password')],
      past: [...current.past, snapshot(current.draft, current.added, current.scope, next.operation)].slice(
        -80,
      ),
      future: current.future.slice(1),
      batch: null,
    }
  }
  const { draft, added = current.added } = operation
  const before = snapshot(current.draft, current.added, current.scope)
  const after = snapshot(draft, added, current.scope)
  const fields: (keyof SafeDraft)[] = routeFields.filter(
    (key) => JSON.stringify(before.draft[key]) !== JSON.stringify(after.draft[key]),
  )
  if (before.scope === 'link' && after.scope === 'link') {
    const from = before.draft
    const to = after.draft
    fields.push(...linkFields.filter((key) => JSON.stringify(from[key]) !== JSON.stringify(to[key])))
  }
  const addedChanged = JSON.stringify(before.added) !== JSON.stringify(after.added)
  const passwordChanged =
    draft.password !== current.draft.password ||
    draft.passwordProtected !== current.draft.passwordProtected ||
    draft.removePassword !== current.draft.removePassword ||
    added.includes('password') !== current.added.includes('password')
  if (!fields.length && !addedChanged)
    return {
      ...current,
      draft,
      added,
      future: passwordChanged ? [] : current.future,
      batch: passwordChanged ? null : current.batch,
    }
  const nodes = addedChanged
    ? [...before.added, ...after.added].filter(
        (node) => before.added.includes(node) !== after.added.includes(node),
      )
    : []
  const editedFields = fields.flatMap((field) => {
    if (field === 'geo') {
      const rows = [...new Set([...before.draft.geo, ...after.draft.geo].map((rule) => rule.id))]
      return rows.flatMap((id) => {
        const from = before.draft.geo.find((rule) => rule.id === id)
        const to = after.draft.geo.find((rule) => rule.id === id)
        return (['country', 'destination'] as const)
          .filter((key) => from?.[key] !== to?.[key])
          .map((key) => `geo:${id}:${key}`)
      })
    }
    if (field === 'preview' && before.draft.preview && after.draft.preview) {
      return (['title', 'description', 'image'] as const)
        .filter((key) => before.draft.preview?.[key] !== after.draft.preview?.[key])
        .map((key) => `preview:${key}`)
    }
    return [field]
  })
  const key = [...new Set([...editedFields, ...nodes])].sort().join(',')
  const structural =
    fields.includes('workflow') ||
    addedChanged ||
    JSON.stringify(before.draft.geo.map((rule) => [rule.id, rule.country])) !==
      JSON.stringify(after.draft.geo.map((rule) => [rule.id, rule.country])) ||
    fields.includes('tags') ||
    (Boolean(before.draft.ios.trim()) && !after.draft.ios.trim()) ||
    (Boolean(before.draft.android.trim()) && !after.draft.android.trim()) ||
    (before.draft.expiresAt === null) !== (after.draft.expiresAt === null) ||
    (before.draft.preview === null) !== (after.draft.preview === null)
  const at = Date.now()
  const elapsed = at - (current.batch?.at ?? 0)
  const coalesce =
    !passwordChanged &&
    current.batch?.key === key &&
    !structural &&
    !current.batch.structural &&
    elapsed < 650
  return {
    ...current,
    draft,
    added,
    past: coalesce
      ? current.past
      : [...current.past, { ...before, operation: nextRouteHistoryOperation() }].slice(-80),
    future: [],
    batch: { key, at, structural },
  }
}
