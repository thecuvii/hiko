import { and, eq, exists, isNull, sql } from 'drizzle-orm'
import { SQLiteSyncDialect } from 'drizzle-orm/sqlite-core'
import { Effect } from 'effect'
import { auditValues } from '@/modules/audit/audit-values'
import { domainAddressAvailable } from '@/modules/domains/domain-address-available'
import { domain } from '@/modules/domains/domain.table'
import { attempt } from '@/server/attempt'
import type { Database } from '@/server/db.server'
import { fail } from '@/server/fail'
import { exampleWorkspace } from './example-workspace'
import { organization } from './organization.table'

// `organization.initialized_at` owns bootstrap completion independently of audit retention or removal of examples.
export const initializeDefaultOrganization = (
  db: Database,
  target: { id: string; name: string },
  person: { id: string; name: string; email: string },
) =>
  Effect.gen(function* () {
    const current = yield* attempt(() =>
      db
        .select({ initializedAt: organization.initializedAt })
        .from(organization)
        .where(eq(organization.id, target.id))
        .get(),
    )
    if (current?.initializedAt !== null && current?.initializedAt !== undefined) return

    const dialect = new SQLiteSyncDialect()
    for (let tryIndex = 0; tryIndex < 3; tryIndex++) {
      const now = Date.now()
      const examples = exampleWorkspace(target.id, now)
      const uninitialized = exists(
        db
          .select({ id: organization.id })
          .from(organization)
          .where(and(eq(organization.id, target.id), isNull(organization.initializedAt))),
      )
      const seededDomain = exists(
        db.select({ id: domain.id }).from(domain).where(eq(domain.id, examples.domain.id)),
      )
      const pendingSeed = and(uninitialized, seededDomain)
      const created = auditValues(
        target.id,
        { type: 'user', id: person.id, name: person.name || person.email },
        'organization.created',
        { id: target.id, label: target.name },
      )
      const auditId = crypto.randomUUID()
      // D1 serializes the atomic batch: examples, the completion timestamp and the creation audit commit together.
      const statements = [
        sql`
          INSERT INTO domain (id, organization_id, hostname, provider, ownership_token, enabled, next_check_at, created_at)
          SELECT ${examples.domain.id}, ${target.id}, ${examples.domain.hostname}, ${examples.domain.provider},
            ${examples.domain.ownershipToken}, 0, ${examples.domain.nextCheckAt}, ${examples.domain.createdAt}
          WHERE ${and(uninitialized, domainAddressAvailable(examples.domain.hostname, examples.domain.basePath ?? ''))}
        `,
        ...examples.links.map(
          (record) =>
            sql`
              INSERT INTO link (id, organization_id, domain_id, slug, destination, password_hash, ios, android, geo,
                social_preview, title, note, archived_at, expires_at, created_by_type, created_by_id, created_by_name,
                created_at, updated_at)
              SELECT ${record.id}, ${target.id}, ${record.domainId}, ${record.slug}, ${record.destination},
                ${record.passwordHash ?? null}, ${record.ios ?? null}, ${record.android ?? null},
                ${JSON.stringify(record.geo ?? {})}, ${record.preview ? JSON.stringify(record.preview) : null},
                ${record.title}, ${record.note}, ${record.archivedAt}, ${record.expiresAt}, ${record.createdByType},
                ${record.createdById}, ${record.createdByName}, ${record.createdAt}, ${record.updatedAt}
              WHERE ${pendingSeed}
            `,
        ),
        ...examples.tags.map(
          (record) =>
            sql`
              INSERT INTO link_tag (link_id, organization_id, tag)
              SELECT ${record.linkId}, ${target.id}, ${record.tag}
              WHERE ${pendingSeed}
            `,
        ),
        ...examples.aliases.map(
          (record) =>
            sql`
              INSERT INTO link_alias (domain_id, slug, link_id, organization_id, created_at)
              SELECT ${record.domainId}, ${record.slug}, ${record.linkId}, ${target.id}, ${record.createdAt}
              WHERE ${pendingSeed}
            `,
        ),
        sql`
          UPDATE organization
          SET initialized_at = ${now}
          WHERE ${and(eq(organization.id, target.id), isNull(organization.initializedAt), seededDomain)}
        `,
        sql`
          INSERT INTO audit (id, organization_id, actor_type, actor_id, actor_name, action, target_id, target_label, details, created_at)
          SELECT ${auditId}, ${target.id}, ${created.actorType}, ${created.actorId}, ${created.actorName},
            ${created.action}, ${created.targetId}, ${created.targetLabel}, ${JSON.stringify(created.details)}, ${created.createdAt}
          FROM organization
          WHERE ${and(eq(organization.id, target.id), eq(organization.initializedAt, now), seededDomain)}
        `,
        sql`SELECT id FROM organization WHERE id = ${target.id} AND initialized_at IS NOT NULL`,
      ]
      const results = yield* attempt(
        () =>
          db.$client.batch(
            statements.map((statement) => {
              const query = dialect.sqlToQuery(statement)
              return db.$client.prepare(query.sql).bind(...query.params)
            }),
          ),
        'Could not initialize your default organization.',
      )
      if (results.at(-1)?.results.length === 1) return
    }
    return yield* fail(
      'DEFAULT_ORGANIZATION_UNAVAILABLE',
      'Could not initialize your default organization.',
      503,
    )
  })
