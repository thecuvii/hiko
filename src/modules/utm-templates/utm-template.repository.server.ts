import { Context, Effect, Layer } from 'effect'
import { and, asc, eq, lt, sql, type SQL } from 'drizzle-orm'
import type { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import type { Database } from '@/server/db.server'
import { fail } from '@/server/fail'
import { violates } from '@/server/violates'
import { audit } from '@/modules/audit/audit.table'
import type { AuditActor } from '@/modules/audit/audit-actor'
import { auditSelection } from '@/modules/audit/audit-selection.server'
import { organization } from '@/modules/organizations/organization.table'
import { utmTemplate } from './utm-template.table'

export type StoredUtmTemplate = typeof utmTemplate.$inferSelect
type UtmTemplateValues = Pick<
  StoredUtmTemplate,
  'name' | 'source' | 'medium' | 'campaign' | 'content' | 'term' | 'updatedAt'
>

const nameTaken = <A>(write: Effect.Effect<A, AppError>) =>
  write.pipe(
    Effect.catchIf(
      violates('UNIQUE constraint failed: utm_template.organization_id, utm_template.name'),
      () => fail('UTM_TEMPLATE_NAME_TAKEN', 'A template with this name already exists.', 409),
    ),
  )

export class UtmTemplateRepository extends Context.Service<
  UtmTemplateRepository,
  {
    list: (organizationId: string) => Effect.Effect<StoredUtmTemplate[], AppError>
    create: (template: StoredUtmTemplate, cap: number, actor: AuditActor) => Effect.Effect<boolean, AppError>
    update: (
      organizationId: string,
      id: string,
      version: number,
      values: UtmTemplateValues,
      actor: AuditActor,
    ) => Effect.Effect<'updated' | 'conflict' | 'missing', AppError>
    remove: (organizationId: string, id: string, actor: AuditActor) => Effect.Effect<boolean, AppError>
  }
>()('hiko/UtmTemplateRepository') {}

export const utmTemplateRepositoryD1 = (db: Database) => {
  // Audit columns read from the template row, so an entry exists only for a row the batch touched.
  const auditTemplate = (
    actor: AuditActor,
    action: string,
    where: SQL | undefined,
    label: SQL.Aliased<string> | typeof utmTemplate.name = utmTemplate.name,
  ) =>
    db.insert(audit).select(
      db
        .select(
          auditSelection(actor, action, {
            organizationId: utmTemplate.organizationId,
            id: utmTemplate.id,
            label,
          }),
        )
        .from(utmTemplate)
        .where(where),
    )
  return Layer.succeed(UtmTemplateRepository, {
    list: (organizationId) =>
      attempt(() =>
        db
          .select()
          .from(utmTemplate)
          .where(eq(utmTemplate.organizationId, organizationId))
          .orderBy(asc(utmTemplate.name)),
      ),
    create: (template, cap, actor) =>
      attempt(async () => {
        // The cap check and the insert are one statement, so concurrent creates cannot pass it together.
        const [created] = await db.batch([
          db
            .insert(utmTemplate)
            .select(
              db
                .select({
                  id: sql<string>`${template.id}`.as('id'),
                  organizationId: organization.id,
                  name: sql<string>`${template.name}`.as('name'),
                  source: sql<string>`${template.source}`.as('source'),
                  medium: sql<string>`${template.medium}`.as('medium'),
                  campaign: sql<string>`${template.campaign}`.as('campaign'),
                  content: sql<string>`${template.content}`.as('content'),
                  term: sql<string>`${template.term}`.as('term'),
                  version: sql<number>`${template.version}`.as('version'),
                  createdAt: sql<number>`${template.createdAt}`.as('created_at'),
                  updatedAt: sql<number>`${template.updatedAt}`.as('updated_at'),
                })
                .from(organization)
                .where(
                  and(
                    eq(organization.id, template.organizationId),
                    lt(db.$count(utmTemplate, eq(utmTemplate.organizationId, template.organizationId)), cap),
                  ),
                ),
            )
            .returning({ id: utmTemplate.id }),
          auditTemplate(actor, 'utm_template.created', eq(utmTemplate.id, template.id)),
        ])
        return created.length > 0
      }).pipe(nameTaken),
    update: (organizationId, id, version, values, actor) =>
      attempt(async () => {
        const target = and(eq(utmTemplate.organizationId, organizationId), eq(utmTemplate.id, id))
        const current = and(target, eq(utmTemplate.version, version))
        // The entry is written first, while the row still matches the expected version; it names the new title.
        const [, updated, existing] = await db.batch([
          auditTemplate(
            actor,
            'utm_template.updated',
            current,
            sql<string>`${values.name}`.as('target_label'),
          ),
          db
            .update(utmTemplate)
            .set({ ...values, version: version + 1 })
            .where(current)
            .returning({ id: utmTemplate.id }),
          db.select({ id: utmTemplate.id }).from(utmTemplate).where(target),
        ])
        return updated.length ? 'updated' : existing.length ? 'conflict' : 'missing'
      }).pipe(nameTaken),
    remove: (organizationId, id, actor) =>
      attempt(async () => {
        const target = and(eq(utmTemplate.organizationId, organizationId), eq(utmTemplate.id, id))
        const [, removed] = await db.batch([
          auditTemplate(actor, 'utm_template.deleted', target),
          db.delete(utmTemplate).where(target).returning({ id: utmTemplate.id }),
        ])
        return removed.length > 0
      }),
  })
}
