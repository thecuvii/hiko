import type { LinkWrite } from './link.repository.server'
import { resolveLinkWorkflow } from './resolve-link-workflow'

const fields = [
  'domainId',
  'slug',
  'destination',
  'title',
  'note',
  'tags',
  'expiresAt',
  'ios',
  'android',
  'geo',
  'preview',
] as const
// Tags are a set; their order is not a change.
const comparable = (link: LinkWrite, field: (typeof fields)[number]) =>
  JSON.stringify(field === 'tags' ? [...link.tags].sort() : link[field])

// The editable fields that differ between two versions of a link.
export const changedLinkFields = (before: LinkWrite, after: LinkWrite) => [
  ...fields.filter((field) => comparable(before, field) !== comparable(after, field)),
  // Configuration edits already describe added/removed stages. Report only independent rewiring.
  ...(JSON.stringify(resolveLinkWorkflow({ ...after, preview: after.preview !== null }, before.workflow)) !==
  JSON.stringify(after.workflow)
    ? ['workflow']
    : []),
  ...(after.passwordHash !== undefined && (after.passwordHash !== null || before.passwordProtected)
    ? ['password']
    : []),
]
