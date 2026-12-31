import { Context, Effect, Layer } from 'effect'
import { chunksOf } from 'effect/Array'
import {
  and,
  asc,
  count,
  eq,
  exists,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  ne,
  notExists,
  notInArray,
  or,
  sql,
} from 'drizzle-orm'
import { alias } from 'drizzle-orm/sqlite-core'
import { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import { fail } from '@/server/fail'
import { violates } from '@/server/violates'
import type { Database } from '@/server/db.server'
import { audit } from '@/modules/audit/audit.table'
import type { AuditActor } from '@/modules/audit/audit-actor'
import { auditSelection } from '@/modules/audit/audit-selection.server'
import { systemActor } from '@/modules/audit/system-actor'
import { domainAddress } from './domain-address'
import { link, linkAlias } from '@/modules/links/link.table'
import { organization } from '@/modules/organizations/organization.table'
import { domain, domainCheck, domainOperation } from './domain.table'
import { domainAddressAvailable } from './domain-address-available'
import { domainInsertSelection } from './domain-insert-selection'
import { domainReadyWhere } from './domain-ready-where'
import { domainReady } from './domain-ready'

export type Domain = typeof domain.$inferSelect
export type DomainCheck = Pick<typeof domainCheck.$inferSelect, 'outcome' | 'reason'>
// Check counts per connection and quarter hour (its start in Unix milliseconds); days in every time zone
// begin on a quarter hour.
export type DomainCheckCount = { domainId: string; at: number } & Record<DomainCheck['outcome'], number>
const addressSql = sql<string>`${domain.hostname} || ${domain.basePath}`.as('target_label')
export class DomainRepository extends Context.Service<
  DomainRepository,
  {
    list: (org: string) => Effect.Effect<Domain[], AppError>
    // All links, and those that redirect while the domain serves (neither archived nor expired), per domain.
    usage: (org: string) => Effect.Effect<Map<string, { links: number; active: number }>, AppError>
    checkDays: (org: string, since: number) => Effect.Effect<DomainCheckCount[], AppError>
    // When each connection's current run of failed checks began; connections whose last decisive check passed are left out.
    failingSince: (org: string) => Effect.Effect<Map<string, number>, AppError>
    pruneChecks: (before: number) => Effect.Effect<number, AppError>
    ensureDefault: (org: string) => Effect.Effect<void, AppError>
    get: (org: string, id: string) => Effect.Effect<Domain | undefined, AppError>
    byAddress: (hostname: string, basePath: string) => Effect.Effect<Domain | undefined, AppError>
    due: () => Effect.Effect<Domain[], AppError>
    deleting: () => Effect.Effect<Domain[], AppError>
    // Domains whose failure has not been reported yet, across organizations.
    pendingAlerts: (limit: number) => Effect.Effect<Domain[], AppError>
    // Queues an alert for domains without one, marks pending alerts delivered, or ends any alert.
    setAlert: (ids: readonly string[], alert: Domain['alert']) => Effect.Effect<void, AppError>
    create: (record: Domain, actor: AuditActor) => Effect.Effect<Domain, AppError>
    // Stores a check's provider state, its alert and the check in the history. The alert is only replaced while
    // it is still `alertBefore`, so a check never undoes a delivery that finished meanwhile.
    saveCheck: (
      record: Domain,
      check: DomainCheck,
      alertBefore: Domain['alert'],
    ) => Effect.Effect<boolean, AppError>
    update: (
      record: Domain,
      actor: AuditActor,
      action: 'domain.resumed' | 'domain.paused' | 'domain.made_default',
    ) => Effect.Effect<boolean, AppError>
    // False when the domain is gone or being deleted.
    setFallback: (
      record: Domain,
      actor: AuditActor,
      fallbackUrl: string | null,
    ) => Effect.Effect<boolean, AppError>
    remove: (org: string, id: string, actor: AuditActor) => Effect.Effect<void, AppError>
    beginRemoval: (org: string, id: string, withLinks?: boolean) => Effect.Effect<void, AppError>
    // Records why provider cleanup failed and when cron retries it.
    deferRemoval: (org: string, id: string, code: string, retryAt: number) => Effect.Effect<void, AppError>
    acquireOperation: (org: string, id: string, token: string) => Effect.Effect<boolean, AppError>
    expireClaims: (createdBefore: number) => Effect.Effect<number, AppError>
    releaseOperation: (id: string, token: string) => Effect.Effect<void, AppError>
  }
>()('hiko/DomainRepository') {}

type DomainResolutionCache = {
  readonly enabled: boolean
  invalidateDomain: (domain: { hostname: string; basePath: string }) => Effect.Effect<void>
  invalidate: (
    addresses: ReadonlyArray<{ hostname: string; basePath: string; slug: string }>,
  ) => Effect.Effect<void>
}
const noopCache: DomainResolutionCache = {
  enabled: false,
  invalidateDomain: () => Effect.void,
  invalidate: () => Effect.void,
}

export const domainRepositoryD1 = (db: Database, cache: DomainResolutionCache = noopCache) => {
  // Earlier addresses on other domains still embed this domain's readiness decision in their cached lookup.
  const earlierAliases = (org: string, id: string) =>
    db
      .select({ hostname: domain.hostname, basePath: domain.basePath, slug: linkAlias.slug })
      .from(linkAlias)
      .innerJoin(link, eq(link.id, linkAlias.linkId))
      .innerJoin(domain, eq(domain.id, linkAlias.domainId))
      .where(and(eq(link.domainId, id), eq(link.organizationId, org), ne(linkAlias.domainId, id)))
  const invalidateWithAliases = (record: Pick<Domain, 'id' | 'organizationId' | 'hostname' | 'basePath'>) =>
    Effect.flatMap(
      cache.enabled
        ? attempt(() => earlierAliases(record.organizationId, record.id)).pipe(
            Effect.catch(() => Effect.succeed([])),
          )
        : Effect.succeed([]),
      (earlier) => Effect.all([cache.invalidateDomain(record), cache.invalidate(earlier)], { discard: true }),
    )
  return Layer.succeed(DomainRepository, {
    acquireOperation: (org, id, token) =>
      attempt(async () => {
        const now = Date.now()
        // Claims the lease unless another operation still holds an unexpired one.
        const rows = await db
          .insert(domainOperation)
          .select(
            db
              .select({
                domainId: domain.id,
                token: sql<string>`${token}`.as('token'),
                expiresAt: sql<number>`${now + 120_000}`.as('expires_at'),
              })
              .from(domain)
              .where(and(eq(domain.id, id), eq(domain.organizationId, org))),
          )
          .onConflictDoUpdate({
            target: domainOperation.domainId,
            set: { token, expiresAt: now + 120_000 },
            setWhere: lt(domainOperation.expiresAt, now),
          })
          .returning({ domainId: domainOperation.domainId })
        return rows.length === 1
      }),
    releaseOperation: (id, token) =>
      attempt(async () => {
        await db
          .delete(domainOperation)
          .where(and(eq(domainOperation.domainId, id), eq(domainOperation.token, token)))
      }),
    list: (org) =>
      attempt(() =>
        db.select().from(domain).where(eq(domain.organizationId, org)).orderBy(asc(domain.createdAt)),
      ),
    usage: (org) =>
      attempt(async () => {
        const now = Date.now()
        const rows = await db
          .select({
            domainId: link.domainId,
            links: count(),
            active: count(
              sql`case when ${and(isNull(link.archivedAt), or(isNull(link.expiresAt), gt(link.expiresAt, now)))} then 1 end`,
            ),
          })
          .from(link)
          .where(eq(link.organizationId, org))
          .groupBy(link.domainId)
        return new Map(rows.map(({ domainId, ...usage }) => [domainId, usage]))
      }),
    checkDays: (org, since) =>
      attempt(() => {
        const at = sql<number>`${domainCheck.checkedAt} / 900000 * 900000`
        const outcomes = (outcome: DomainCheck['outcome']) =>
          count(sql`case when ${domainCheck.outcome} = ${outcome} then 1 end`)
        return db
          .select({
            domainId: domainCheck.domainId,
            at,
            ok: outcomes('ok'),
            failed: outcomes('failed'),
            pending: outcomes('pending'),
          })
          .from(domainCheck)
          .where(and(eq(domainCheck.organizationId, org), gte(domainCheck.checkedAt, since)))
          .groupBy(domainCheck.domainId, at)
      }),
    failingSince: (org) =>
      attempt(async () => {
        const passed = alias(domainCheck, 'passed')
        const rows = await db
          .select({ domainId: domainCheck.domainId, since: sql<number>`min(${domainCheck.checkedAt})` })
          .from(domainCheck)
          .where(
            and(
              eq(domainCheck.organizationId, org),
              eq(domainCheck.outcome, 'failed'),
              notExists(
                db
                  .select()
                  .from(passed)
                  .where(
                    and(
                      eq(passed.domainId, domainCheck.domainId),
                      eq(passed.outcome, 'ok'),
                      gt(passed.checkedAt, domainCheck.checkedAt),
                    ),
                  ),
              ),
            ),
          )
          .groupBy(domainCheck.domainId)
        return new Map(rows.map((row) => [row.domainId, row.since]))
      }),
    pruneChecks: (before) =>
      attempt(async () => {
        const removed = await db
          .delete(domainCheck)
          .where(lt(domainCheck.checkedAt, before))
          .returning({ id: domainCheck.id })
        return removed.length
      }),
    // The oldest serving domain becomes the default whenever an organization has none.
    // A default that stopped serving gives up the role; the oldest serving domain takes it.
    ensureDefault: (org) =>
      attempt(async () => {
        const candidate = alias(domain, 'candidate')
        const current = alias(domain, 'current_default')
        await db.batch([
          db
            .update(domain)
            .set({ isDefault: false })
            .where(
              and(
                eq(domain.organizationId, org),
                eq(domain.isDefault, true),
                notInArray(
                  domain.id,
                  db
                    .select({ id: candidate.id })
                    .from(candidate)
                    .where(and(eq(candidate.organizationId, org), domainReadyWhere(candidate))),
                ),
              ),
            ),
          db
            .update(domain)
            .set({ isDefault: true })
            .where(
              and(
                inArray(
                  domain.id,
                  db
                    .select({ id: candidate.id })
                    .from(candidate)
                    .where(and(eq(candidate.organizationId, org), domainReadyWhere(candidate)))
                    .orderBy(asc(candidate.createdAt))
                    .limit(1),
                ),
                notExists(
                  db
                    .select()
                    .from(current)
                    .where(and(eq(current.organizationId, org), eq(current.isDefault, true))),
                ),
              ),
            ),
        ])
      }),
    get: (org, id) =>
      attempt(() =>
        db
          .select()
          .from(domain)
          .where(and(eq(domain.organizationId, org), eq(domain.id, id)))
          .get(),
      ),
    byAddress: (hostname, basePath) =>
      attempt(() =>
        db
          .select()
          .from(domain)
          .where(and(eq(domain.hostname, hostname), eq(domain.basePath, basePath)))
          .get(),
      ),
    due: () =>
      attempt(() =>
        db
          .select()
          .from(domain)
          .where(
            and(
              ne(domain.provider, 'example'),
              eq(domain.enabled, true),
              lte(domain.nextCheckAt, Date.now()),
            ),
          )
          .orderBy(asc(domain.nextCheckAt))
          .limit(20),
      ),
    pendingAlerts: (limit) =>
      attempt(() =>
        db.select().from(domain).where(eq(domain.alert, 'pending')).orderBy(asc(domain.id)).limit(limit),
      ),
    setAlert: (ids, alert) =>
      attempt(async () => {
        // Reserve room for the new alert value and the pending-state guard within D1's 100 parameters.
        const statements = chunksOf([...new Set(ids)], 98).map((part) =>
          db
            .update(domain)
            .set({ alert })
            .where(
              and(
                inArray(domain.id, part),
                alert === 'pending'
                  ? isNull(domain.alert)
                  : alert === 'sent'
                    ? eq(domain.alert, 'pending')
                    : isNotNull(domain.alert),
              ),
            ),
        )
        const [first, ...rest] = statements
        if (first) await db.batch([first, ...rest])
      }),
    deleting: () =>
      attempt(() =>
        db
          .select()
          .from(domain)
          .where(and(eq(domain.providerStatus, 'deleting'), lte(domain.nextCheckAt, Date.now())))
          .orderBy(asc(domain.nextCheckAt))
          .limit(5),
      ),
    create: (record, actor) =>
      attempt(async () => {
        const available = and(
          eq(organization.id, record.organizationId),
          domainAddressAvailable(record.hostname, record.basePath),
        )
        // The same predicate gates both writes in one transaction; rejected claims never add an audit.
        const [, inserted] = await db.batch([
          db.insert(audit).select(
            db
              .select(
                auditSelection(actor, 'domain.connected', {
                  organizationId: organization.id,
                  id: sql<string>`${record.id}`.as('target_id'),
                  label: sql<string>`${domainAddress(record)}`.as('target_label'),
                }),
              )
              .from(organization)
              .where(available),
          ),
          db
            .insert(domain)
            .select(db.select(domainInsertSelection(record)).from(organization).where(available))
            .returning({ id: domain.id }),
        ])
        return inserted.length > 0
      }).pipe(
        Effect.catchIf(violates('UNIQUE constraint'), () => Effect.succeed(false)),
        Effect.flatMap((created) =>
          created
            ? Effect.succeed(record)
            : fail('DOMAIN_TAKEN', 'This hostname and path overlap an existing connection.', 409),
        ),
      ),
    saveCheck: (record, check, alertBefore) =>
      attempt(async () => {
        const scope = and(
          eq(domain.id, record.id),
          eq(domain.organizationId, record.organizationId),
          ne(domain.providerStatus, 'deleting'),
        )
        const {
          ownershipVerified,
          providerId,
          dnsStatus,
          tlsStatus,
          providerStatus,
          validationRecords,
          lastError,
          nextCheckAt,
          lastCheckedAt,
          alert,
        } = record
        // The history row is written only while the connection exists and is not being deleted.
        const [, updated] = await db.batch([
          db.insert(domainCheck).select(
            db
              .select({
                id: sql<string>`lower(hex(randomblob(16)))`.as('id'),
                domainId: domain.id,
                organizationId: domain.organizationId,
                checkedAt: sql<number>`${lastCheckedAt ?? Date.now()}`.as('checked_at'),
                outcome: sql<DomainCheck['outcome']>`${check.outcome}`.as('outcome'),
                reason: sql<string | null>`${check.reason}`.as('reason'),
              })
              .from(domain)
              .where(scope),
          ),
          db
            .update(domain)
            .set({
              ownershipVerified,
              providerId,
              dnsStatus,
              tlsStatus,
              providerStatus,
              validationRecords,
              lastError,
              nextCheckAt,
              lastCheckedAt,
              alert: sql`CASE WHEN ${domain.alert} IS ${alertBefore} THEN ${alert} ELSE ${domain.alert} END`,
            })
            .where(scope)
            .returning({ id: domain.id }),
        ])
        return updated.length > 0
      }).pipe(
        // Ready checks leave redirect data unchanged; only loss of readiness must evict snapshots and aliases.
        Effect.tap((updated) =>
          updated && !domainReady(record) ? invalidateWithAliases(record) : Effect.void,
        ),
      ),
    update: (record, actor, action) =>
      attempt(async () => {
        const scope = and(
          eq(domain.id, record.id),
          eq(domain.organizationId, record.organizationId),
          ne(domain.providerStatus, 'deleting'),
        )
        // Each action writes only its own flags, so a concurrent pause and make-default cannot undo each other.
        // Only a serving domain becomes the default; audit only a change that applies.
        const applies = action === 'domain.made_default' ? and(scope, domainReadyWhere(domain)) : scope
        const auditWrite = db.insert(audit).select(
          db
            .select(
              auditSelection(actor, action, {
                organizationId: domain.organizationId,
                id: domain.id,
                label: addressSql,
              }),
            )
            .from(domain)
            .where(applies),
        )
        const update = db
          .update(domain)
          .set(
            action === 'domain.resumed'
              ? // Paused domains skip checks; a resumed one is due at once.
                { enabled: true, nextCheckAt: Date.now() }
              : action === 'domain.paused'
                ? { enabled: false, isDefault: false }
                : { isDefault: true },
          )
          .where(applies)
          .returning({ id: domain.id })
        if (action !== 'domain.made_default') {
          const [, updated] = await db.batch([auditWrite, update])
          return updated.length > 0
        }
        const target = alias(domain, 'target')
        const [, , updated] = await db.batch([
          auditWrite,
          db
            .update(domain)
            .set({ isDefault: false })
            .where(
              and(
                eq(domain.organizationId, record.organizationId),
                exists(
                  db
                    .select()
                    .from(target)
                    .where(
                      and(
                        eq(target.id, record.id),
                        eq(target.organizationId, record.organizationId),
                        domainReadyWhere(target),
                      ),
                    ),
                ),
              ),
            ),
          update,
        ])
        return updated.length > 0
      }).pipe(
        Effect.tap((updated) =>
          updated && action !== 'domain.made_default' ? invalidateWithAliases(record) : Effect.void,
        ),
      ),
    setFallback: (record, actor, fallbackUrl) =>
      attempt(async () => {
        const scope = and(
          eq(domain.id, record.id),
          eq(domain.organizationId, record.organizationId),
          ne(domain.providerStatus, 'deleting'),
        )
        const [, updated] = await db.batch([
          db.insert(audit).select(
            db
              .select(
                auditSelection(actor, 'domain.fallback_changed', {
                  organizationId: domain.organizationId,
                  id: domain.id,
                  label: addressSql,
                }),
              )
              .from(domain)
              .where(scope),
          ),
          db.update(domain).set({ fallbackUrl }).where(scope).returning({ id: domain.id }),
        ])
        return updated.length > 0
      }).pipe(Effect.tap((updated) => (updated ? cache.invalidateDomain(record) : Effect.void))),
    beginRemoval: (org, id, withLinks = false) =>
      attempt(async () => {
        const address = cache.enabled
          ? await db
              .select({ hostname: domain.hostname, basePath: domain.basePath })
              .from(domain)
              .where(and(eq(domain.id, id), eq(domain.organizationId, org)))
              .get()
          : undefined
        // Earlier addresses on other domains go with the links deleted here; the domain marker misses them.
        const earlier = cache.enabled && withLinks ? await earlierAliases(org, id) : []
        const mark = db
          .update(domain)
          // Due now, so cron finishes a cleanup this request is interrupted in.
          .set({
            enabled: false,
            isDefault: false,
            providerStatus: 'deleting',
            nextCheckAt: Date.now(),
            // A fresh deletion starts a new stuck-cleanup window; retries preserve an already-sent alert.
            alert: sql`CASE WHEN ${domain.providerStatus} = 'deleting' THEN ${domain.alert} ELSE NULL END`,
          })
          .where(
            and(
              eq(domain.id, id),
              eq(domain.organizationId, org),
              notExists(db.select().from(link).where(eq(link.domainId, id))),
            ),
          )
          .returning({ id: domain.id })
        // Removing the links and marking the domain happen together, so no new link can slip in between.
        const rows = withLinks
          ? (
              await db.batch([
                db.delete(link).where(and(eq(link.domainId, id), eq(link.organizationId, org))),
                mark,
              ])
            )[1]
          : await mark
        if (!rows.length)
          throw new AppError({
            code: 'DOMAIN_IN_USE',
            message: 'Delete or move this domain’s links first.',
            status: 409,
          })
        return { address, earlier }
      }).pipe(
        Effect.tap(({ address, earlier }) =>
          Effect.all([address ? cache.invalidateDomain(address) : Effect.void, cache.invalidate(earlier)]),
        ),
        Effect.asVoid,
      ),
    deferRemoval: (org, id, code, retryAt) =>
      attempt(async () => {
        await db
          .update(domain)
          .set({ lastError: code, lastCheckedAt: Date.now(), nextCheckAt: retryAt })
          .where(
            and(eq(domain.id, id), eq(domain.organizationId, org), eq(domain.providerStatus, 'deleting')),
          )
      }),
    expireClaims: (createdBefore) =>
      attempt(async () => {
        const now = Date.now()
        // Unverified claims never provisioned a provider resource; skip any claim under an active check.
        const expired = and(
          eq(domain.provider, 'cloudflare-saas'),
          eq(domain.ownershipVerified, false),
          isNull(domain.providerId),
          lt(domain.createdAt, createdBefore),
          notExists(
            db
              .select()
              .from(domainOperation)
              .where(and(eq(domainOperation.domainId, domain.id), gte(domainOperation.expiresAt, now))),
          ),
        )
        const [, removed] = await db.batch([
          db.insert(audit).select(
            db
              // Without a fixed id, each expired claim gets its own entry.
              .select(
                auditSelection(systemActor, 'domain.expired', {
                  organizationId: domain.organizationId,
                  id: domain.id,
                  label: addressSql,
                }),
              )
              .from(domain)
              .where(expired),
          ),
          db.delete(domain).where(expired).returning({ id: domain.id }),
        ])
        return removed.length
      }),
    remove: (org, id, actor) => {
      const target = and(eq(domain.id, id), eq(domain.organizationId, org))
      return attempt(async () => {
        const address = cache.enabled
          ? await db
              .select({ hostname: domain.hostname, basePath: domain.basePath })
              .from(domain)
              .where(target)
              .get()
          : undefined
        await db.batch([
          db.insert(audit).select(
            db
              .select(
                auditSelection(actor, 'domain.deleted', {
                  organizationId: domain.organizationId,
                  id: domain.id,
                  label: addressSql,
                }),
              )
              .from(domain)
              .where(target),
          ),
          db.delete(domain).where(target),
        ])
        return address
      }).pipe(
        Effect.catchIf(violates('FOREIGN KEY constraint'), () =>
          fail('DOMAIN_IN_USE', 'Delete or move this domain’s links first.', 409),
        ),
        Effect.tap((address) => (address ? cache.invalidateDomain(address) : Effect.void)),
        Effect.asVoid,
      )
    },
  })
}
