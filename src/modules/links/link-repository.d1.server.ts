import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  gt,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  ne,
  notExists,
  or,
  sql,
} from 'drizzle-orm'
import { alias } from 'drizzle-orm/sqlite-core'
import type { BatchItem } from 'drizzle-orm/batch'
import type { SQLiteColumn } from 'drizzle-orm/sqlite-core'
import { Effect, Layer, Schema } from 'effect'
import { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import { createDb } from '@/server/db.server'
import { violates } from '@/server/violates'
import { audit } from '@/modules/audit/audit.table'
import { auditSelection } from '@/modules/audit/audit-selection.server'
import { auditValues } from '@/modules/audit/audit-values'
import { domain } from '@/modules/domains/domain.table'
import { domainReadyWhere } from '@/modules/domains/domain-ready-where'
import { link, linkAlias, linkTag } from './link.table'
import { LinkRepository } from './link.repository.server'
import type { LinkChange, LinkLookup, LinkWriteOutcome } from './link.repository.server'
import type { LinkFilter, LinkRecord } from './link.schema'
import { linkPage } from './link-page'
import { linkResolutionCacheKV } from './link-resolution-cache.kv.server'
import { linkMissCache } from './link-miss-cache.server'
import { linkImageObject } from './link-image-object.table'
import { managedLinkImageKey } from './managed-link-image-key'
import { resolveLinkWorkflow } from './resolve-link-workflow'
import { workflowProblem } from './workflow-problem'

type Row = { link: typeof link.$inferSelect } & Pick<
  typeof domain.$inferSelect,
  'hostname' | 'basePath' | 'provider'
>
// Whether a stored link still sends visitors to these destinations. IS compares the optional ones, null included;
// geo is stored as the JSON text of the map.
const sameDestinations = (target: Pick<LinkRecord, 'destination' | 'ios' | 'android' | 'geo'>) =>
  sql`${link.destination} = ${target.destination} AND ${link.ios} IS ${target.ios} AND ${link.android} IS ${target.android} AND ${link.geo} = ${JSON.stringify(target.geo)}`
const orders = {
  newest: [desc(link.createdAt), desc(link.id)],
  name: [asc(link.slug), asc(link.id)],
}
const toRecord = (
  {
    link: {
      createdByType,
      createdById,
      createdByName,
      passwordHash,
      destinationAlert: _alert,
      writeOperation: _writeOperation,
      ...record
    },
    hostname,
    basePath,
    provider,
  }: Row,
  tags: string[],
): LinkRecord => ({
  ...record,
  workflow: resolveLinkWorkflow(
    { ...record, passwordProtected: passwordHash !== null, preview: record.preview !== null },
    record.workflow,
  ),
  passwordProtected: passwordHash !== null,
  hostname,
  basePath,
  createdBy: { type: createdByType, id: createdById, name: createdByName },
  tags,
  example: provider === 'example',
})
const labelSql = sql<string>`${domain.hostname} || ${domain.basePath} || '/' || ${link.slug}`.as(
  'target_label',
)

const slugTaken = new AppError({
  code: 'SLUG_TAKEN',
  message: 'This short code is already used on this domain.',
  status: 409,
})
const domainNotReady = new AppError({
  code: 'DOMAIN_NOT_READY',
  message: 'The domain is no longer available. Refresh and choose an active domain.',
  status: 409,
})
// D1 binds at most 100 parameters per statement.
const chunks = <T>(items: readonly T[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  )

const Miss = Schema.Struct({ fallbackUrl: Schema.NullOr(Schema.String) })
const Fallbacks = Schema.Array(
  Schema.Struct({ basePath: Schema.String, fallbackUrl: Schema.NullOr(Schema.String) }),
)

export const linkRepositoryD1 = (
  binding: D1Database,
  cache = linkResolutionCacheKV(),
  misses = linkMissCache(),
  appUrl = 'http://localhost:3000',
) => {
  const db = createDb(binding)
  const select = () =>
    db
      .select({ link, hostname: domain.hostname, basePath: domain.basePath, provider: domain.provider })
      .from(link)
      .innerJoin(domain, eq(link.domainId, domain.id))
  // Every address that resolves to these links: the current one and earlier ones.
  const addresses = async (org: string, ids: readonly string[]) =>
    !cache.enabled
      ? []
      : (
          await Promise.all(
            chunks([...new Set(ids)], 90).flatMap((part) => [
              db
                .select({
                  id: link.id,
                  hostname: domain.hostname,
                  basePath: domain.basePath,
                  slug: link.slug,
                })
                .from(link)
                .innerJoin(domain, eq(link.domainId, domain.id))
                .where(and(eq(link.organizationId, org), inArray(link.id, part))),
              db
                .select({
                  id: linkAlias.linkId,
                  hostname: domain.hostname,
                  basePath: domain.basePath,
                  slug: linkAlias.slug,
                })
                .from(linkAlias)
                .innerJoin(domain, eq(linkAlias.domainId, domain.id))
                .where(and(eq(linkAlias.organizationId, org), inArray(linkAlias.linkId, part))),
            ]),
          )
        ).flat()
  const hydrate = async (rows: Row[]): Promise<LinkRecord[]> => {
    if (!rows.length) return []
    const tags = (
      await Promise.all(
        chunks(
          rows.map((row) => row.link.id),
          100,
        ).map((part) => db.select().from(linkTag).where(inArray(linkTag.linkId, part))),
      )
    ).flat()
    return rows.map((row) =>
      toRecord(
        row,
        tags
          .filter((tag) => tag.linkId === row.link.id)
          .map((tag) => tag.tag)
          .sort(),
      ),
    )
  }
  const get = async (org: string, id: string) =>
    (await hydrate(await select().where(and(eq(link.organizationId, org), eq(link.id, id)))))[0] ?? null
  const matching = (org: string, filter: LinkFilter) => {
    const now = Date.now()
    const conditions = [eq(link.organizationId, org)]
    if (filter.domainId) conditions.push(eq(link.domainId, filter.domainId))
    if (filter.creator) conditions.push(eq(link.createdById, filter.creator))
    const search = filter.search?.trim()
    if (search) {
      // Literal substrings retain SQLite's ASCII case folding without D1's 50-byte LIKE-pattern limit.
      const matches = (column: SQLiteColumn) => sql`instr(lower(${column}), lower(${search})) > 0`
      conditions.push(or(matches(link.slug), matches(link.title), matches(link.destination))!)
    }
    if (filter.tags?.length)
      conditions.push(
        exists(
          db
            .select()
            .from(linkTag)
            .where(and(eq(linkTag.linkId, link.id), inArray(linkTag.tag, filter.tags.slice(0, 20)))),
        ),
      )
    const status = filter.status ?? 'all'
    if (status === 'archived') conditions.push(isNotNull(link.archivedAt))
    else conditions.push(isNull(link.archivedAt))
    if (status === 'expired') conditions.push(lte(link.expiresAt, now))
    if (status === 'active')
      conditions.push(
        or(isNull(link.expiresAt), gt(link.expiresAt, now))!,
        // Example links never redirect, so they are never active.
        notExists(
          db
            .select()
            .from(domain)
            .where(and(eq(domain.id, link.domainId), eq(domain.provider, 'example'))),
        ),
      )
    return and(...conditions)
  }
  // The write statement of each change is its guard: downstream statements key off `link.write_operation`, never `audit`.
  const statementsFor = (
    { record, audit: change, version }: LinkChange,
    operation: string,
  ): { checkIndex: number; statements: BatchItem<'sqlite'>[] } => {
    const { id, organizationId: org, domainId, slug } = record
    const value = <T>(name: string, input: T) => sql<T>`${input}`.as(name)
    const imageUrl = record.preview?.image ?? null
    const imageKey = managedLinkImageKey(imageUrl, appUrl)
    // Attaching a managed image requires ownership by this organization; edits that keep an already-saved active
    // image remain allowed so unrelated changes (title, tags, archive) are never blocked.
    const imageAvailable = imageKey
      ? exists(
          db
            .select()
            .from(linkImageObject)
            .where(
              and(
                eq(linkImageObject.key, imageKey),
                eq(linkImageObject.state, 'active'),
                version !== undefined && imageUrl !== null
                  ? or(
                      eq(linkImageObject.organizationId, org),
                      sql`json_extract(${link.preview}, '$.image') = ${imageUrl}`,
                    )
                  : eq(linkImageObject.organizationId, org),
              ),
            ),
        )
      : undefined
    const applied = exists(
      db
        .select({ id: link.id })
        .from(link)
        .where(and(eq(link.id, id), eq(link.writeOperation, operation))),
    )
    // A link that takes an address ends its use as another link's earlier address.
    const claim = db
      .delete(linkAlias)
      .where(and(eq(linkAlias.domainId, domainId), eq(linkAlias.slug, slug), applied))
    // One statement for all tags keeps a 100-link batch well inside D1's per-request query limit.
    // Drizzle has no table-valued functions, so json_each stays a fragment.
    const insertTags = record.tags.length
      ? [
          db.insert(linkTag).select(
            db
              .select({
                linkId: link.id,
                organizationId: link.organizationId,
                tag: sql<string>`json_each.value`.as('tag'),
              })
              .from(link)
              .innerJoin(sql`json_each(${JSON.stringify(record.tags)})`, sql`true`)
              .where(and(eq(link.id, id), eq(link.writeOperation, operation))),
          ),
        ]
      : []
    const insertAudit = db.insert(audit).select(
      db
        .select(
          auditSelection(
            change.actor,
            change.action,
            { organizationId: link.organizationId, id: link.id, label: labelSql },
            change.details,
            operation,
          ),
        )
        .from(link)
        .innerJoin(domain, eq(link.domainId, domain.id))
        .where(and(eq(link.id, id), eq(link.writeOperation, operation))),
    )
    if (version === undefined) {
      return {
        checkIndex: 0,
        statements: [
          // A new link is written only on a ready domain of its organization.
          db.insert(link).select(
            db
              .select({
                id: value('id', id),
                organizationId: domain.organizationId,
                domainId: domain.id,
                slug: value('slug', slug),
                destination: value('destination', record.destination),
                workflow: value(
                  'workflow',
                  record.workflow === null ? null : JSON.stringify(record.workflow),
                ),
                passwordHash: value('password_hash', record.passwordHash ?? null),
                ios: value('ios', record.ios),
                android: value('android', record.android),
                geo: value('geo', JSON.stringify(record.geo)),
                preview: value(
                  'social_preview',
                  record.preview === null ? null : JSON.stringify(record.preview),
                ),
                title: value('title', record.title),
                note: value('note', record.note),
                archivedAt: value('archived_at', record.archivedAt),
                expiresAt: value('expires_at', record.expiresAt),
                // Inserts list every column; a new destination is unchecked.
                destinationStatus: value('destination_status', null),
                destinationCheckedAt: value('destination_checked_at', null),
                destinationFailure: value('destination_failure', null),
                destinationAlert: value('destination_alert', null),
                createdByType: value('created_by_type', record.createdBy.type),
                createdById: value('created_by_id', record.createdBy.id),
                createdByName: value('created_by_name', record.createdBy.name),
                writeOperation: value('write_operation', operation),
                version: value('version', 1),
                createdAt: value('created_at', record.createdAt),
                updatedAt: value('updated_at', record.updatedAt),
              })
              .from(domain)
              .where(
                and(
                  eq(domain.id, domainId),
                  eq(domain.organizationId, org),
                  domainReadyWhere(domain),
                  imageAvailable,
                ),
              ),
          ),
          claim,
          ...insertTags,
          insertAudit,
        ],
      }
    }
    // A link may keep a domain that is no longer ready, but never move to one.
    const domainAllowed = exists(
      db
        .select({ id: domain.id })
        .from(domain)
        .where(
          and(
            eq(domain.id, domainId),
            eq(domain.organizationId, org),
            ne(domain.providerStatus, 'deleting'),
            or(eq(link.domainId, domain.id), domainReadyWhere(domain)),
          ),
        ),
    )
    const canUpdate = and(
      eq(link.id, id),
      eq(link.organizationId, org),
      eq(link.version, version),
      domainAllowed,
      imageAvailable,
    )
    return {
      checkIndex: 1,
      statements: [
        // The address a link leaves keeps redirecting to it; read before the update below changes it.
        db
          .insert(linkAlias)
          .select(
            db
              .select({
                domainId: link.domainId,
                slug: link.slug,
                linkId: link.id,
                organizationId: link.organizationId,
                createdAt: sql<number>`${record.updatedAt}`.as('created_at'),
              })
              .from(link)
              .where(and(canUpdate, or(ne(link.domainId, domainId), ne(link.slug, slug)))),
          )
          .onConflictDoNothing(),
        db
          .update(link)
          .set({
            domainId,
            slug,
            destination: record.destination,
            workflow: record.workflow,
            passwordHash: record.passwordHash,
            ios: record.ios,
            android: record.android,
            geo: record.geo,
            preview: record.preview,
            title: record.title,
            note: record.note,
            archivedAt: record.archivedAt,
            expiresAt: record.expiresAt,
            // New destinations have not been checked yet.
            destinationStatus: sql`CASE WHEN ${sameDestinations(record)} THEN ${link.destinationStatus} ELSE NULL END`,
            destinationCheckedAt: sql`CASE WHEN ${sameDestinations(record)} THEN ${link.destinationCheckedAt} ELSE NULL END`,
            destinationFailure: sql`CASE WHEN ${sameDestinations(record)} THEN ${link.destinationFailure} ELSE NULL END`,
            destinationAlert: sql`CASE WHEN ${sameDestinations(record)} THEN ${link.destinationAlert} ELSE NULL END`,
            writeOperation: operation,
            version: sql`${link.version} + 1`,
            updatedAt: record.updatedAt,
          })
          .where(canUpdate),
        claim,
        db.delete(linkTag).where(and(eq(linkTag.linkId, id), eq(linkTag.organizationId, org), applied)),
        ...insertTags,
        insertAudit,
      ],
    }
  }
  // Why a guarded change wrote nothing.
  const missReason = ({ record, version }: LinkChange) =>
    Effect.gen(function* () {
      const current =
        version === undefined
          ? undefined
          : yield* attempt(() =>
              db
                .select({ version: link.version, preview: link.preview })
                .from(link)
                .where(and(eq(link.id, record.id), eq(link.organizationId, record.organizationId)))
                .get(),
            )
      if (version !== undefined) {
        if (!current) return new AppError({ code: 'NOT_FOUND', message: 'Link not found.', status: 404 })
        if (current.version !== version)
          return new AppError({
            code: 'VERSION_CONFLICT',
            message: 'Someone else changed this link. Load the latest version before saving.',
            status: 409,
          })
      }
      const imageKey = managedLinkImageKey(record.preview?.image, appUrl)
      if (imageKey) {
        const keepingExisting = version !== undefined && current?.preview?.image === record.preview?.image
        const image = yield* attempt(() =>
          db
            .select({ key: linkImageObject.key })
            .from(linkImageObject)
            .where(
              and(
                eq(linkImageObject.key, imageKey),
                eq(linkImageObject.state, 'active'),
                keepingExisting ? undefined : eq(linkImageObject.organizationId, record.organizationId),
              ),
            )
            .get(),
        )
        if (!image)
          return new AppError({
            code: 'IMAGE_UNAVAILABLE',
            message: 'That uploaded image is no longer available. Choose another image.',
            status: 409,
          })
      }
      return domainNotReady
    })
  const commit = (input: readonly LinkChange[]): Effect.Effect<LinkWriteOutcome[], AppError> =>
    Effect.gen(function* () {
      // Bulk edits also change configured stages. Store their effective topology atomically with fields.
      const changes = yield* Effect.forEach(input, (change) => {
        const config = { ...change.record, preview: change.record.preview !== null }
        const workflow = resolveLinkWorkflow(config, change.record.workflow)
        const problem = workflowProblem(workflow, config)
        return problem
          ? Effect.fail(new AppError({ code: 'INVALID_WORKFLOW', message: problem, status: 400 }))
          : Effect.succeed({ ...change, record: { ...change.record, workflow } })
      })
      const groups = changes.map((change) => statementsFor(change, crypto.randomUUID()))
      const [first, ...rest] = groups.flatMap((group) => group.statements)
      if (!first) return []
      // Old addresses must be captured before a slug change or domain move commits.
      const updates = changes.filter((change) => change.version !== undefined)
      const previous = yield* attempt(async () =>
        (
          await Promise.all(
            [...new Set(updates.map((change) => change.record.organizationId))].map((org) =>
              addresses(
                org,
                updates
                  .filter((change) => change.record.organizationId === org)
                  .map((change) => change.record.id),
              ),
            ),
          )
        ).flat(),
      ).pipe(Effect.catch(() => Effect.succeed([])))
      const results = yield* attempt(() => db.batch([first, ...rest])).pipe(
        Effect.catchIf(violates('UNIQUE constraint'), () => Effect.succeed(null)),
      )
      if (!results) {
        if (changes.length === 1) return [{ ok: false, error: slugTaken }]
        // One taken short code fails the whole batch; retry one at a time to find it.
        return (yield* Effect.forEach(changes, (change) => commit([change]))).flat()
      }
      const starts = groups.map((_, index) =>
        groups.slice(0, index).reduce((total, group) => total + group.statements.length, 0),
      )
      const outcomes = yield* Effect.forEach(
        changes,
        (change, index): Effect.Effect<LinkWriteOutcome, AppError> => {
          if (results[starts[index] + groups[index].checkIndex]?.meta.changes) {
            const { passwordHash: _passwordHash, ...record } = change.record
            return Effect.succeed({
              ok: true,
              item: {
                ...record,
                tags: [...change.record.tags].sort(),
                version: (change.version ?? 0) + 1,
              },
            })
          }
          return Effect.map(missReason(change), (error) => ({ ok: false, error }))
        },
        { concurrency: 'unbounded' },
      )
      const written = new Set(outcomes.flatMap((outcome) => (outcome.ok ? [outcome.item.id] : [])))
      const writtenItems = outcomes.flatMap((outcome) => (outcome.ok ? [outcome.item] : []))
      yield* cache.invalidate([...previous.filter((address) => written.has(address.id)), ...writtenItems])
      yield* Effect.forEach(
        writtenItems,
        (item) => misses.invalidate(item.hostname, ['link', item.hostname, item.basePath, item.slug]),
        { concurrency: 5, discard: true },
      )
      return outcomes
    })
  const resolution = (row: Row) => ({ ...toRecord(row, []), passwordHash: row.link.passwordHash })
  // One read on the hot path, without tags: the serving domain with its fallback, the link at the address, and
  // an earlier address's link while that link's domain still serves.
  const lookUp = async (address: {
    hostname: string
    basePath: string
    slug: string
  }): Promise<LinkLookup> => {
    const earlier = alias(link, 'earlier_link')
    const current = alias(domain, 'current_domain')
    const [row] = await db
      .select({
        domainId: domain.id,
        fallbackUrl: domain.fallbackUrl,
        hostname: domain.hostname,
        basePath: domain.basePath,
        provider: domain.provider,
        link,
        earlier,
        earlierHostname: current.hostname,
        earlierBasePath: current.basePath,
        earlierProvider: current.provider,
      })
      .from(domain)
      .leftJoin(link, and(eq(link.domainId, domain.id), eq(link.slug, address.slug)))
      .leftJoin(linkAlias, and(eq(linkAlias.domainId, domain.id), eq(linkAlias.slug, address.slug)))
      .leftJoin(earlier, eq(earlier.id, linkAlias.linkId))
      .leftJoin(current, and(eq(current.id, earlier.domainId), domainReadyWhere(current)))
      .where(
        and(
          eq(domain.hostname, address.hostname),
          eq(domain.basePath, address.basePath),
          domainReadyWhere(domain),
        ),
      )
    if (!row) return { link: null, fallbackUrl: null, domainId: null }
    const { domainId, fallbackUrl, hostname, basePath, provider } = row
    if (row.link)
      return { link: resolution({ link: row.link, hostname, basePath, provider }), fallbackUrl, domainId }
    const { earlier: moved, earlierHostname, earlierBasePath, earlierProvider } = row
    if (!moved || earlierHostname === null || earlierBasePath === null || earlierProvider === null)
      return { link: null, fallbackUrl, domainId: null }
    return {
      link: resolution({
        link: moved,
        hostname: earlierHostname,
        basePath: earlierBasePath,
        provider: earlierProvider,
      }),
      fallbackUrl,
      domainId,
    }
  }
  return Layer.succeed(LinkRepository, {
    identities: (org, ids) =>
      attempt(async () =>
        (
          await Promise.all(
            chunks([...new Set(ids)], 99).map((part) =>
              db
                .select({
                  id: link.id,
                  hostname: domain.hostname,
                  basePath: domain.basePath,
                  slug: link.slug,
                  destination: link.destination,
                })
                .from(link)
                .innerJoin(domain, eq(link.domainId, domain.id))
                .where(and(eq(link.organizationId, org), inArray(link.id, part))),
            ),
          )
        ).flat(),
      ),
    domainLinks: (org) =>
      attempt(() =>
        db
          .select({ id: link.id, domainId: link.domainId, slug: link.slug })
          .from(link)
          .where(eq(link.organizationId, org)),
      ),
    exportPage: (org, filter, cursor) =>
      attempt(async () => {
        const items = await hydrate(
          await select()
            .where(and(matching(org, filter), cursor ? gt(link.id, cursor) : undefined))
            .orderBy(asc(link.id))
            .limit(250),
        )
        return { items, nextCursor: items.length === 250 ? (items.at(-1)?.id ?? null) : null }
      }),
    facets: (org) =>
      attempt(async () => {
        const [tags, creators] = await Promise.all([
          db
            .select({ tag: linkTag.tag, count: count() })
            .from(linkTag)
            .where(eq(linkTag.organizationId, org))
            .groupBy(linkTag.tag)
            .orderBy(desc(count()), asc(linkTag.tag))
            .limit(200),
          db
            .selectDistinct({ type: link.createdByType, id: link.createdById, name: link.createdByName })
            .from(link)
            .where(eq(link.organizationId, org))
            .orderBy(asc(link.createdByName))
            .limit(100),
        ])
        return { tags, creators }
      }),
    get: (org, id) => attempt(() => get(org, id)),
    getMany: (org, ids) =>
      attempt(async () =>
        (
          await Promise.all(
            chunks([...new Set(ids)], 99).map(async (part) =>
              hydrate(await select().where(and(eq(link.organizationId, org), inArray(link.id, part)))),
            ),
          )
        ).flat(),
      ),
    expiring: (org, until) =>
      attempt(async () => {
        // Example links never redirect, so their expiry needs no attention.
        const where = and(
          eq(link.organizationId, org),
          isNull(link.archivedAt),
          gt(link.expiresAt, Date.now()),
          lte(link.expiresAt, until),
          ne(domain.provider, 'example'),
        )
        const [rows, counted] = await Promise.all([
          select().where(where).orderBy(asc(link.expiresAt), asc(link.id)).limit(50),
          db
            .select({ total: count() })
            .from(link)
            .innerJoin(domain, eq(link.domainId, domain.id))
            .where(where),
        ])
        return { items: await hydrate(rows), total: counted[0]?.total ?? 0 }
      }),
    broken: (org) =>
      attempt(async () => {
        const where = and(
          eq(link.organizationId, org),
          isNull(link.archivedAt),
          or(isNull(link.expiresAt), gt(link.expiresAt, Date.now())),
          inArray(link.destinationStatus, ['missing', 'failing', 'unreachable']),
          ne(domain.provider, 'example'),
        )
        const [rows, counted] = await Promise.all([
          select().where(where).orderBy(desc(link.destinationCheckedAt), asc(link.id)).limit(50),
          db
            .select({ total: count() })
            .from(link)
            .innerJoin(domain, eq(link.domainId, domain.id))
            .where(where),
        ])
        return { items: await hydrate(rows), total: counted[0]?.total ?? 0 }
      }),
    staleDestinations: (limit) =>
      attempt(() =>
        db
          .select({
            id: link.id,
            organizationId: link.organizationId,
            hostname: domain.hostname,
            basePath: domain.basePath,
            slug: link.slug,
            destination: link.destination,
            ios: link.ios,
            android: link.android,
            geo: link.geo,
            destinationStatus: link.destinationStatus,
            destinationFailure: link.destinationFailure,
            destinationAlert: link.destinationAlert,
          })
          .from(link)
          .innerJoin(domain, eq(link.domainId, domain.id))
          .where(
            and(
              isNull(link.archivedAt),
              or(isNull(link.expiresAt), gt(link.expiresAt, Date.now())),
              ne(domain.provider, 'example'),
              // Each destination is checked at most every six hours, however few links there are.
              or(
                isNull(link.destinationCheckedAt),
                lt(link.destinationCheckedAt, Date.now() - 6 * 3_600_000),
              ),
            ),
          )
          // SQLite sorts nulls first, so never-checked destinations lead and the index serves the order.
          .orderBy(asc(link.destinationCheckedAt), asc(link.id))
          .limit(limit),
      ),
    saveDestinationChecks: (checks, checkedAt) =>
      attempt(async () => {
        const [first, ...rest] = checks.map((check) =>
          db
            .update(link)
            .set({
              destinationStatus: check.status,
              destinationFailure: check.failure,
              destinationAlert: check.alert,
              destinationCheckedAt: checkedAt,
            })
            // Destinations changed while they were being checked keep their fresh, unchecked state.
            .where(and(eq(link.id, check.id), sameDestinations(check))),
        )
        if (first) await db.batch([first, ...rest])
      }),
    pendingDestinationAlerts: (limit) =>
      attempt(() =>
        db
          .select({
            id: link.id,
            organizationId: link.organizationId,
            hostname: domain.hostname,
            basePath: domain.basePath,
            slug: link.slug,
            destination: link.destination,
            ios: link.ios,
            android: link.android,
            geo: link.geo,
            destinationStatus: link.destinationStatus,
            destinationFailure: link.destinationFailure,
            destinationAlert: link.destinationAlert,
          })
          .from(link)
          .innerJoin(domain, eq(link.domainId, domain.id))
          .where(eq(link.destinationAlert, 'pending'))
          .orderBy(asc(link.id))
          .limit(limit),
      ),
    settleDestinationAlerts: (ids, alert) =>
      attempt(async () => {
        // Reserve two of D1's 100 parameters for the new alert value and pending-state guard.
        const parts = chunks([...new Set(ids)], 98).map((part) =>
          db
            .update(link)
            .set({ destinationAlert: alert })
            // A link whose destinations changed meanwhile has no alert left to settle.
            .where(and(inArray(link.id, part), eq(link.destinationAlert, 'pending'))),
        )
        const [first, ...rest] = parts
        if (first) await db.batch([first, ...rest])
      }),
    destinationsInUse: (org, destinations) =>
      attempt(async () =>
        (
          await Promise.all(
            chunks([...new Set(destinations)], 99).map((part) =>
              db
                .selectDistinct({ destination: link.destination })
                .from(link)
                .where(and(eq(link.organizationId, org), inArray(link.destination, part))),
            ),
          )
        )
          .flat()
          .map((row) => row.destination),
      ),
    unavailableImages: (org, images) =>
      attempt(async () => {
        const managed = new Map<string, string>()
        for (const image of images) {
          const key = managedLinkImageKey(image, appUrl)
          if (key) managed.set(image, key)
        }
        if (managed.size === 0) return []
        const keys = [...new Set(managed.values())]
        const available = new Set(
          (
            await Promise.all(
              chunks(keys, 90).map((part) =>
                db
                  .select({ key: linkImageObject.key })
                  .from(linkImageObject)
                  .where(
                    and(
                      eq(linkImageObject.organizationId, org),
                      eq(linkImageObject.state, 'active'),
                      inArray(linkImageObject.key, part),
                    ),
                  ),
              ),
            )
          )
            .flat()
            .map((row) => row.key),
        )
        return [...managed.entries()].filter(([, key]) => !available.has(key)).map(([url]) => url)
      }),
    slugOwners: (domainId, slugs) =>
      attempt(async () =>
        (
          await Promise.all(
            chunks([...new Set(slugs)], 99).map((part) =>
              db
                .select({ slug: link.slug, id: link.id })
                .from(link)
                .where(and(eq(link.domainId, domainId), inArray(link.slug, part))),
            ),
          )
        ).flat(),
      ),
    matchingIds: (org, filter) =>
      attempt(async () =>
        (
          await db
            .select({ id: link.id })
            .from(link)
            .where(matching(org, filter))
            .orderBy(...orders.newest)
        ).map((row) => row.id),
      ),
    list: (org, filter) =>
      attempt(async () => {
        const where = matching(org, filter)
        const { page, pageSize } = linkPage(filter)
        const [rows, total] = await Promise.all([
          select()
            .where(where)
            // Click-based sorts are ranked by the caller; the store only knows creation and name order.
            .orderBy(...orders[filter.sort === 'name' ? 'name' : 'newest'])
            .limit(pageSize)
            .offset((page - 1) * pageSize),
          db.select({ value: count() }).from(link).where(where).get(),
        ])
        return { items: await hydrate(rows), total: total?.value ?? 0, page, pageSize }
      }),
    resolve: (hostname, slug, basePath) =>
      Effect.gen(function* () {
        const address = { hostname, slug, basePath }
        const key = ['link', hostname, basePath, slug]
        const missed = yield* misses.read(hostname, key, Miss)
        if (missed) return { link: null, fallbackUrl: missed.fallbackUrl, domainId: null }
        const cached = yield* cache.read(address)
        if (cached) return cached
        const readAt = Date.now()
        const lookup = yield* attempt(() => lookUp(address))
        // Found links are invalidated on every write; misses only lapse, within the same 30 seconds.
        if (lookup.link) yield* cache.write(address, lookup, readAt)
        else yield* misses.write(hostname, key, Miss, { fallbackUrl: lookup.fallbackUrl }, readAt)
        return lookup
      }),
    fallbackFor: (hostname, pathname) =>
      Effect.gen(function* () {
        const key = ['domains', hostname]
        const readAt = Date.now()
        const domains =
          (yield* misses.read(hostname, key, Fallbacks)) ??
          (yield* attempt(() =>
            db
              .select({ basePath: domain.basePath, fallbackUrl: domain.fallbackUrl })
              .from(domain)
              .where(and(eq(domain.hostname, hostname), domainReadyWhere(domain))),
          ).pipe(Effect.tap((rows) => misses.write(hostname, key, Fallbacks, rows, readAt))))
        const holding = domains.filter(
          ({ basePath }) => basePath === '' || pathname === basePath || pathname.startsWith(`${basePath}/`),
        )
        const longest = Math.max(-1, ...holding.map(({ basePath }) => basePath.length))
        return holding.find(({ basePath }) => basePath.length === longest)?.fallbackUrl ?? null
      }),
    aliases: (org, id) =>
      attempt(() =>
        db
          .select({
            domainId: linkAlias.domainId,
            hostname: domain.hostname,
            basePath: domain.basePath,
            slug: linkAlias.slug,
            createdAt: linkAlias.createdAt,
          })
          .from(linkAlias)
          .innerJoin(domain, eq(linkAlias.domainId, domain.id))
          .where(and(eq(linkAlias.organizationId, org), eq(linkAlias.linkId, id)))
          .orderBy(desc(linkAlias.createdAt)),
      ),
    removeAlias: (org, id, address, actor) =>
      attempt(async () => {
        const target = and(
          eq(linkAlias.organizationId, org),
          eq(linkAlias.linkId, id),
          eq(linkAlias.domainId, address.domainId),
          eq(linkAlias.slug, address.slug),
        )
        const found = await db
          .select({ hostname: domain.hostname, basePath: domain.basePath })
          .from(linkAlias)
          .innerJoin(domain, eq(linkAlias.domainId, domain.id))
          .where(target)
          .get()
        if (!found) return null
        const [, removed] = await db.batch([
          db.insert(audit).values(
            auditValues(org, actor, 'link.alias_removed', {
              id,
              label: `${found.hostname}${found.basePath}/${address.slug}`,
            }),
          ),
          db.delete(linkAlias).where(target).returning({ slug: linkAlias.slug }),
        ])
        return removed.length ? { ...found, slug: address.slug } : null
      }).pipe(
        Effect.tap((removed) => (removed ? cache.invalidate([removed]) : Effect.void)),
        Effect.map(Boolean),
      ),
    write: (change) =>
      Effect.flatMap(commit([change]), ([outcome]) =>
        outcome?.ok
          ? Effect.succeed(outcome.item)
          : Effect.fail(
              outcome?.error ??
                new AppError({ code: 'UNAVAILABLE', message: 'The link was not saved.', status: 503 }),
            ),
      ),
    writeMany: commit,
    removeMany: (org, ids, actor) =>
      attempt(async () => {
        const previous = await addresses(org, ids).catch(() => [])
        const statements = chunks([...new Set(ids)], 80).flatMap((part) => {
          const target = and(eq(link.organizationId, org), inArray(link.id, part))
          return [
            db.insert(audit).select(
              db
                .select(
                  auditSelection(actor, 'link.deleted', {
                    organizationId: link.organizationId,
                    id: link.id,
                    label: labelSql,
                  }),
                )
                .from(link)
                .innerJoin(domain, eq(link.domainId, domain.id))
                .where(target),
            ),
            db.delete(link).where(target).returning({ id: link.id }),
          ]
        })
        const [first, ...rest] = statements
        if (!first) return { removed: [], previous }
        const results = await db.batch([first, ...rest])
        return {
          removed: results.flatMap((result) => (Array.isArray(result) ? result.map((row) => row.id) : [])),
          previous,
        }
      }).pipe(
        Effect.tap(({ removed, previous }) =>
          cache.invalidate(previous.filter((address) => removed.includes(address.id))),
        ),
        Effect.map(({ removed }) => removed),
      ),
  })
}
