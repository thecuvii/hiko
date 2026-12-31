import { and, desc, eq, isNull, sql } from 'drizzle-orm'
import { Layer } from 'effect'
import { attempt } from '@/server/attempt'
import type { Database } from '@/server/db.server'
import { audit } from '@/modules/audit/audit.table'
import { auditValues } from '@/modules/audit/audit-values'
import { auditSelection } from '@/modules/audit/audit-selection.server'
import { AnalyticsShareRepository } from './analytics-share.repository.server'
import { analyticsShare } from './analytics-share.table'

export const analyticsShareRepositoryD1 = (db: Database) =>
  Layer.succeed(AnalyticsShareRepository, {
    get: (id) =>
      attempt(async () => (await db.select().from(analyticsShare).where(eq(analyticsShare.id, id)))[0]),
    list: (org) =>
      attempt(() =>
        db
          .select()
          .from(analyticsShare)
          .where(eq(analyticsShare.organizationId, org))
          .orderBy(desc(analyticsShare.createdAt)),
      ),
    create: (share, actor) =>
      attempt(async () => {
        await db.batch([
          db.insert(analyticsShare).values(share),
          db.insert(audit).values(
            auditValues(share.organizationId, actor, 'analytics_share.created', {
              id: share.id,
              label: 'Analytics report',
            }),
          ),
        ])
      }),
    revoke: (org, id, actor) =>
      attempt(async () => {
        const target = and(
          eq(analyticsShare.organizationId, org),
          eq(analyticsShare.id, id),
          isNull(analyticsShare.revokedAt),
        )
        const [, updated] = await db.batch([
          db.insert(audit).select(
            db
              .select(
                auditSelection(actor, 'analytics_share.revoked', {
                  organizationId: analyticsShare.organizationId,
                  id: analyticsShare.id,
                  label: sql<string>`'Analytics report'`.as('target_label'),
                }),
              )
              .from(analyticsShare)
              .where(target),
          ),
          db
            .update(analyticsShare)
            .set({ revokedAt: Date.now() })
            .where(target)
            .returning({ id: analyticsShare.id }),
        ])
        return updated.length > 0
      }),
  })
