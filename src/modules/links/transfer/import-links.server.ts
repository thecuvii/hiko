import { Effect, Schema } from 'effect'
import { assert } from '@/server/assert'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { DomainRepository } from '@/modules/domains/domain.repository.server'
import { domainAddress } from '@/modules/domains/domain-address'
import { normalizeBasePath } from '@/modules/domains/normalize-base-path'
import { normalizeHostname } from '@/modules/domains/normalize-hostname'
import { LinkRepository } from '@/modules/links/link.repository.server'
import type { LinkRecord } from '@/modules/links/link.schema'
import { draftLink } from '@/modules/links/draft-link.server'
import type { LinkDraft } from '@/modules/links/draft-link.server'
import type { LinkChange } from '@/modules/links/link.repository.server'
import { hashLinkDraft } from '@/modules/links/hash-link-draft.server'
import { shortLabel } from '@/modules/links/short-label'
import { LinkTargeting } from '@/modules/links/link-targeting.schema'
import { LinkPreview } from '@/modules/links/link-preview.schema'
import { linkFieldError } from '@/modules/links/link-field-error'
import { importBatches } from './import-batches'
import { validSlug } from '@/modules/links/valid-slug'
import { LinkWorkflow } from '@/modules/links/link-workflow.schema'

const Row = Schema.Struct({
  ...LinkTargeting.fields,
  workflow: Schema.optional(Schema.NullOr(LinkWorkflow)),
  preview: Schema.optional(Schema.NullOr(LinkPreview)),
  passwordProtected: Schema.Boolean.pipe(Schema.withDecodingDefaultTypeKey(Effect.succeed(false))),
  password: Schema.optional(Schema.NullOr(Schema.String)),
  hostname: Schema.String,
  basePath: Schema.String.pipe(Schema.withDecodingDefaultTypeKey(Effect.succeed(''))),
  slug: Schema.String.pipe(Schema.withDecodingDefaultTypeKey(Effect.succeed(''))),
  destination: Schema.String,
  title: Schema.String.pipe(Schema.withDecodingDefaultTypeKey(Effect.succeed(''))),
  note: Schema.String.pipe(Schema.withDecodingDefaultTypeKey(Effect.succeed(''))),
  tags: Schema.Array(Schema.String).pipe(Schema.withDecodingDefaultTypeKey(Effect.succeed([]))),
  expiresAt: Schema.NullOr(Schema.Number).pipe(Schema.withDecodingDefaultTypeKey(Effect.succeed(null))),
  archived: Schema.Boolean.pipe(Schema.withDecodingDefaultTypeKey(Effect.succeed(false))),
})
// A row that would be created notes whether its destination is already used in this workspace; a row whose
// short code is taken suggests a free variant, such as pricing-2.
export type ImportOutcome =
  | {
      row: number
      ok: true
      label: string
      destination: string
      duplicate: boolean
      claim: string
      item: LinkRecord | null
    }
  | { row: number; ok: false; code: string; error: string; suggestion?: string; claim?: string }
type Prepared =
  | { row: number; ok: true; record: LinkDraft }
  | { row: number; ok: false; code: string; error: string; taken?: { domainId: string; slug: string } }
// Numbered variants offered when a short code is taken.
const variants = (slug: string) =>
  Array.from({ length: 9 }, (_, index) => `${slug}-${index + 2}`).filter(validSlug)

// Imports new links; a dry run validates every row and writes nothing. A file checked in several requests
// passes the short codes earlier requests claimed or suggested as reserved "domainId/slug" keys, so claims and
// suggestions hold across the whole file; each row reports the key it claims.
export const importLinks = (rows: readonly unknown[], dryRun: boolean, reserved: readonly string[] = []) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:write')
    yield* assert(
      importBatches(rows, dryRun).length <= 1,
      'TOO_MANY_ROWS',
      dryRun
        ? 'Check at most 100 rows per request.'
        : 'Send at most 100 rows, and at most 10 with passwords, per request.',
    )
    const domains = yield* (yield* DomainRepository).list(actor.organizationId)
    const repo = yield* LinkRepository
    const prepared = yield* Effect.forEach(rows, (input, index) =>
      Effect.gen(function* () {
        const row = yield* Schema.decodeUnknownEffect(Row)(input).pipe(Effect.mapError(linkFieldError))
        if (row.passwordProtected && !row.password)
          return yield* fail(
            'PASSWORD_REQUIRED',
            'Set a new password for this protected link before importing.',
          )
        // Match connections the same way they were normalized when added.
        const address = {
          hostname: normalizeHostname(row.hostname),
          basePath: normalizeBasePath(row.basePath),
        }
        const domain = domains.find(
          (item) => item.hostname === address.hostname && item.basePath === address.basePath,
        )
        if (!domain)
          return yield* fail('DOMAIN_NOT_FOUND', `Connect ${domainAddress(address)} before importing.`)
        const record = yield* draftLink(
          {
            domainId: domain.id,
            slug: row.slug || undefined,
            destination: row.destination,
            workflow: row.workflow ?? undefined,
            password: row.password,
            ios: row.ios,
            android: row.android,
            geo: row.geo,
            preview: row.preview,
            title: row.title,
            note: row.note,
            tags: row.tags,
            expiresAt: row.expiresAt,
          },
          null,
          domain,
        )
        return {
          row: index + 1,
          ok: true,
          record: { ...record, archivedAt: row.archived ? record.createdAt : null },
        } satisfies Prepared
      }).pipe(
        Effect.catch((error) =>
          Effect.succeed<Prepared>({ row: index + 1, ok: false, code: error.code, error: error.message }),
        ),
      ),
    )
    const unavailable = new Set(
      yield* repo.unavailableImages(
        actor.organizationId,
        prepared.flatMap((item) =>
          item.ok && item.record.preview?.image ? [item.record.preview.image] : [],
        ),
      ),
    )
    const validated = prepared.map((item): Prepared =>
      item.ok && item.record.preview?.image && unavailable.has(item.record.preview.image)
        ? {
            row: item.row,
            ok: false,
            code: 'IMAGE_UNAVAILABLE',
            error: 'That uploaded image is no longer available. Choose another image.',
          }
        : item,
    )
    // One lookup per domain finds which of these short codes are already in use, as domain/slug keys.
    const owned = (codes: ReadonlyArray<{ domainId: string; slug: string }>) => {
      const byDomain = new Map<string, string[]>()
      for (const { domainId, slug } of codes)
        byDomain.set(domainId, [...(byDomain.get(domainId) ?? []), slug])
      return Effect.forEach(
        byDomain,
        ([domainId, slugs]) =>
          repo
            .slugOwners(domainId, slugs)
            .pipe(Effect.map((owners) => owners.map((owner) => `${domainId}/${owner.slug}`))),
        { concurrency: 'unbounded' },
      ).pipe(Effect.map((keys) => new Set(keys.flat())))
    }
    const claimed = yield* owned(validated.flatMap((item) => (item.ok ? [item.record] : [])))
    for (const key of reserved) claimed.add(key)
    // Rows in one file claim short codes in order.
    const checked = validated.map((item): Prepared => {
      if (!item.ok) return item
      const key = `${item.record.domainId}/${item.record.slug}`
      if (claimed.has(key))
        return {
          row: item.row,
          ok: false,
          code: 'SLUG_TAKEN',
          error: `/${item.record.slug} is already used on ${domainAddress(item.record)}.`,
          taken: { domainId: item.record.domainId, slug: item.record.slug },
        }
      claimed.add(key)
      return item
    })
    // Each taken short code gets the first variant that is free in the store and not claimed by another row.
    const taken = checked.flatMap((item) => (!item.ok && item.taken ? [item.taken] : []))
    const used = yield* owned(
      taken.flatMap(({ domainId, slug }) => variants(slug).map((variant) => ({ domainId, slug: variant }))),
    )
    const suggestions = new Map<number, string>()
    for (const item of checked) {
      if (item.ok || !item.taken) continue
      const { domainId, slug } = item.taken
      const free = variants(slug).find(
        (variant) => !used.has(`${domainId}/${variant}`) && !claimed.has(`${domainId}/${variant}`),
      )
      if (!free) continue
      claimed.add(`${domainId}/${free}`)
      suggestions.set(item.row, free)
    }
    const accepted = checked.flatMap((item) => (item.ok ? [item] : []))
    // Only a check reports destinations that links in this workspace already use.
    const inUse = new Set(
      dryRun
        ? yield* repo.destinationsInUse(
            actor.organizationId,
            accepted.map((item) => item.record.destination),
          )
        : [],
    )
    // Only rows that will be written pay for password hashing.
    const written = dryRun
      ? []
      : yield* repo.writeMany(
          yield* Effect.forEach(accepted, (item) =>
            hashLinkDraft(item.record).pipe(
              Effect.map((record): LinkChange => ({
                record,
                audit: { actor, action: 'link.created', details: { via: 'import' } },
              })),
            ),
          ),
        )
    const outcomes = new Map(written.map((outcome, index) => [accepted[index]?.row, outcome]))
    return checked.map((item): ImportOutcome => {
      if (!item.ok) {
        const suggestion = suggestions.get(item.row)
        return {
          row: item.row,
          ok: false,
          code: item.code,
          error: item.error,
          ...(suggestion && item.taken && { suggestion, claim: `${item.taken.domainId}/${suggestion}` }),
        }
      }
      const outcome = outcomes.get(item.row)
      if (outcome && !outcome.ok)
        return { row: item.row, ok: false, code: outcome.error.code, error: outcome.error.message }
      return {
        row: item.row,
        ok: true,
        label: shortLabel(item.record),
        destination: item.record.destination,
        duplicate: inUse.has(item.record.destination),
        claim: `${item.record.domainId}/${item.record.slug}`,
        item: outcome?.ok ? outcome.item : null,
      }
    })
  })
