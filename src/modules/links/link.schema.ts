import { Schema } from 'effect'
import type { AuditActor } from '@/modules/audit/audit-actor'
import type { LinkSort, LinkStatus } from './link-status.constants'
import { validDestination } from './valid-destination'
import { LinkTargeting } from './link-targeting.schema'
import { LinkPreview } from './link-preview.schema'
import { LinkWorkflow } from './link-workflow.schema'

const ShortText = Schema.String.pipe(Schema.check(Schema.isMaxLength(200)))
export const LinkInput = Schema.Struct({
  ...LinkTargeting.fields,
  workflow: Schema.optional(LinkWorkflow),
  preview: Schema.optional(Schema.NullOr(LinkPreview)),
  password: Schema.optional(
    Schema.NullOr(
      Schema.String.pipe(Schema.check(Schema.isMinLength(8)), Schema.check(Schema.isMaxLength(128))),
    ),
  ),
  domainId: Schema.String.pipe(Schema.check(Schema.isMinLength(1)), Schema.check(Schema.isMaxLength(200))),
  slug: Schema.optional(Schema.String.pipe(Schema.check(Schema.isMaxLength(64)))),
  destination: Schema.String.pipe(
    Schema.check(Schema.isMaxLength(4096)),
    Schema.check(
      Schema.makeFilter(validDestination, {
        message: 'Enter an http:// or https:// destination URL without credentials.',
      }),
    ),
  ),
  title: Schema.optional(ShortText),
  note: Schema.optional(Schema.String.pipe(Schema.check(Schema.isMaxLength(2000)))),
  tags: Schema.optional(
    Schema.Array(
      Schema.String.pipe(Schema.check(Schema.isMinLength(1)), Schema.check(Schema.isMaxLength(32))),
    ).pipe(Schema.check(Schema.isMaxLength(20))),
  ),
  expiresAt: Schema.optional(
    Schema.NullOr(Schema.Number.pipe(Schema.check(Schema.isInt()), Schema.check(Schema.isGreaterThan(0)))),
  ),
})
export type LinkInput = typeof LinkInput.Type
export type LinkRecord = {
  id: string
  organizationId: string
  domainId: string
  hostname: string
  basePath: string
  slug: string
  destination: string
  workflow: LinkWorkflow | null
  passwordProtected: boolean
  ios: string | null
  android: string | null
  geo: Record<string, string>
  preview: LinkPreview | null
  title: string
  note: string
  archivedAt: number | null
  expiresAt: number | null
  // The worst finding of the last background check across every destination; null until checked.
  destinationStatus: 'ok' | 'missing' | 'failing' | 'unreachable' | null
  destinationCheckedAt: number | null
  // Which route branch the worst finding came from: default, ios, android or geo:<country>.
  destinationFailure: string | null
  version: number
  createdAt: number
  updatedAt: number
  createdBy: AuditActor
  tags: string[]
  // Sample data on an example domain; it never redirects.
  example: boolean
}
export type LinkFilter = {
  search?: string
  domainId?: string
  tags?: string[]
  creator?: string
  status?: LinkStatus
  sort?: LinkSort
  page?: number
  pageSize?: number
}
