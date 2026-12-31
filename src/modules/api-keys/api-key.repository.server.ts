import { Context, Effect, Layer } from 'effect'
import { and, desc, eq, gt, isNull, or } from 'drizzle-orm'
import { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import type { Database } from '@/server/db.server'
import { audit } from '@/modules/audit/audit.table'
import type { AuditActor } from '@/modules/audit/audit-actor'
import { auditSelection } from '@/modules/audit/audit-selection.server'
import { auditValues } from '@/modules/audit/audit-values'
import { apiKey } from './api-key.table'

type StoredKey = typeof apiKey.$inferSelect
export class KeyRepository extends Context.Service<
  KeyRepository,
  {
    list: (org: string) => Effect.Effect<Array<Omit<StoredKey, 'tokenHash'>>, AppError>
    create: (key: StoredKey, actor: AuditActor) => Effect.Effect<void, AppError>
    revoke: (org: string, id: string, actor: AuditActor) => Effect.Effect<boolean, AppError>
    roll: (
      org: string,
      id: string,
      secret: { prefix: string; tokenHash: string },
      actor: AuditActor,
    ) => Effect.Effect<boolean, AppError>
  }
>()('hiko/KeyRepository') {}
export const keyRepositoryD1 = (db: Database) =>
  Layer.succeed(KeyRepository, {
    list: (org) =>
      attempt(async () =>
        (
          await db.select().from(apiKey).where(eq(apiKey.organizationId, org)).orderBy(desc(apiKey.createdAt))
        ).map(({ tokenHash: _hash, ...key }) => key),
      ),
    create: (key, actor) =>
      attempt(async () => {
        await db.batch([
          db.insert(apiKey).values(key),
          db
            .insert(audit)
            .values(
              auditValues(key.organizationId, actor, 'api_key.created', { id: key.id, label: key.name }),
            ),
        ])
      }),
    revoke: (org, id, actor) =>
      attempt(async () => {
        const now = Date.now()
        const active = and(eq(apiKey.organizationId, org), eq(apiKey.id, id), isNull(apiKey.revokedAt))
        // Audit only a key this request actually revokes.
        const [, revoked] = await db.batch([
          db.insert(audit).select(
            db
              .select(
                auditSelection(actor, 'api_key.revoked', {
                  organizationId: apiKey.organizationId,
                  id: apiKey.id,
                  label: apiKey.name,
                }),
              )
              .from(apiKey)
              .where(active),
          ),
          db.update(apiKey).set({ revokedAt: now }).where(active).returning({ id: apiKey.id }),
        ])
        return revoked.length > 0
      }),
    // Replaces the secret of an active, unexpired key; the old secret stops working at once.
    roll: (org, id, secret, actor) =>
      attempt(async () => {
        const active = and(
          eq(apiKey.organizationId, org),
          eq(apiKey.id, id),
          isNull(apiKey.revokedAt),
          or(isNull(apiKey.expiresAt), gt(apiKey.expiresAt, Date.now())),
        )
        const [, rolled] = await db.batch([
          db.insert(audit).select(
            db
              .select(
                auditSelection(actor, 'api_key.rolled', {
                  organizationId: apiKey.organizationId,
                  id: apiKey.id,
                  label: apiKey.name,
                }),
              )
              .from(apiKey)
              .where(active),
          ),
          db.update(apiKey).set(secret).where(active).returning({ id: apiKey.id }),
        ])
        return rolled.length > 0
      }),
  })
