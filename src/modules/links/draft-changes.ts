import { formatDate } from '@/components/ui/format-date'
import { displayUrl } from './display-url'
import type { LinkDraft } from './link-draft'
import type { LinkNode } from './link-node'
import { routeRules } from './route-rules'
import { utmParameters } from './utm-parameters'
import { withoutUtm } from './without-utm'

// One edited field: its key lines up the same field across drafts, e.g. geo:JP for one country rule.
export type DraftChange = { key: string; field: string; before: string; after: string }

const shown = (url: string) => displayUrl(url) || 'none'
const sameTags = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join()
const pendingFields: Partial<Record<LinkNode, string>> = {
  preview: 'Social preview',
  password: 'Password',
  expiry: 'Expires',
  ios: 'iOS',
  android: 'Android',
}

// Every field that differs from before to after, in page order, as the save bar lists it.
// A blank short code keeps the current one.
export const draftChanges = (
  before: LinkDraft,
  after: LinkDraft,
  domainLabel: (domainId: string) => string,
  added?: readonly LinkNode[],
): DraftChange[] => {
  const changes: DraftChange[] = []
  if (JSON.stringify(before.workflow) !== JSON.stringify(after.workflow))
    changes.push({ key: 'workflow', field: 'Workflow', before: 'Previous routing', after: 'Edited routing' })
  const add = (key: string, field: string, from: string, to: string) => {
    if (from !== to) changes.push({ key, field, before: from, after: to })
  }
  // URLs compare as typed: two that read the same, such as with and without a root slash, are still an edit.
  const addUrl = (key: string, field: string, from: string, to: string) => {
    if (from.trim() !== to.trim()) changes.push({ key, field, before: shown(from), after: shown(to) })
  }
  const slug = after.slug.trim().toLowerCase() || before.slug
  add(
    'shortLink',
    'Short link',
    `${domainLabel(before.domainId)}/${before.slug}`,
    `${domainLabel(after.domainId)}/${slug}`,
  )
  add('title', 'Title', before.title.trim() || 'none', after.title.trim() || 'none')
  if (!sameTags(before.tags, after.tags))
    add('tags', 'Tags', before.tags.join(', ') || 'none', after.tags.join(', ') || 'none')
  add('note', 'Note', before.note.trim() || 'none', after.note.trim() || 'none')
  if (JSON.stringify(before.preview) !== JSON.stringify(after.preview)) {
    const from = before.preview ? `custom: ${before.preview.title}` : 'from destination'
    const to = after.preview ? `custom: ${after.preview.title}` : 'from destination'
    changes.push({
      key: 'preview',
      field: 'Social preview',
      before: from,
      after: to === from ? `${to}, edited` : to,
    })
  }
  const passwordChanged = Boolean(after.password) || (after.removePassword && before.passwordProtected)
  if (passwordChanged)
    add(
      'password',
      'Password',
      before.passwordProtected ? 'on' : 'off',
      after.password ? (before.passwordProtected ? 'new password' : 'on') : 'off',
    )
  add(
    'expiry',
    'Expires',
    before.expiresAt === null ? 'never' : formatDate(before.expiresAt, true),
    after.expiresAt === null ? 'never' : formatDate(after.expiresAt, true),
  )
  addUrl('ios', 'iOS', before.ios, after.ios)
  addUrl('android', 'Android', before.android, after.android)
  const countries = [...new Set([...before.geo, ...after.geo].map((rule) => rule.country))].sort()
  for (const country of countries) {
    const from = before.geo.find((rule) => rule.country === country)?.destination ?? ''
    const to = after.geo.find((rule) => rule.country === country)?.destination ?? ''
    addUrl(`geo:${country}`, `${country} rule`, from, to)
  }
  // A destination that only changed its UTM parameters reads as a UTM change.
  if (withoutUtm(before.destination) === withoutUtm(after.destination))
    add(
      'destination',
      'UTM',
      utmParameters(before.destination).join(', ') || 'none',
      utmParameters(after.destination).join(', ') || 'none',
    )
  else addUrl('destination', 'Default destination', before.destination, after.destination)
  // Editors include unfinished intent; saved and remote diffs omit this argument.
  if (added) {
    const present = new Set(routeRules(after, []))
    const changed = new Set(changes.map((change) => change.key))
    for (const node of added) {
      const field = pendingFields[node]
      if (field && !present.has(node) && !changed.has(node)) {
        changes.push({ key: node, field, before: 'none', after: 'not set yet' })
        changed.add(node)
      }
    }
    for (const rule of after.geo) {
      const key = `geo:${rule.country}`
      if (!rule.destination.trim() && !changed.has(key)) {
        changes.push({ key, field: `${rule.country} rule`, before: 'none', after: 'not set yet' })
        changed.add(key)
      }
    }
  }
  return changes
}
