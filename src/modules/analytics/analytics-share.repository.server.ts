import { Context, Effect } from 'effect'
import type { AppError } from '@/server/app-error'
import type { AuditActor } from '@/modules/audit/audit-actor'
import type { analyticsShare } from './analytics-share.table'

export type AnalyticsShare = typeof analyticsShare.$inferSelect
export class AnalyticsShareRepository extends Context.Service<
  AnalyticsShareRepository,
  {
    get: (id: string) => Effect.Effect<AnalyticsShare | undefined, AppError>
    list: (organizationId: string) => Effect.Effect<AnalyticsShare[], AppError>
    create: (share: AnalyticsShare, actor: AuditActor) => Effect.Effect<void, AppError>
    revoke: (organizationId: string, id: string, actor: AuditActor) => Effect.Effect<boolean, AppError>
  }
>()('hiko/AnalyticsShareRepository') {}
