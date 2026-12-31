import { and, asc, eq, exists, gt, inArray, isNull, ne, notExists, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/sqlite-core'
import { Context, Effect, Layer } from 'effect'
import { AppError } from '@/server/app-error'
import { attempt } from '@/server/attempt'
import type { Database } from '@/server/db.server'
import { session, user } from '@/modules/auth/auth.table'
import { domain } from '@/modules/domains/domain.table'
import { audit } from '@/modules/audit/audit.table'
import type { AuditActor } from '@/modules/audit/audit-actor'
import { auditSelection } from '@/modules/audit/audit-selection.server'
import { auditValues } from '@/modules/audit/audit-values'
import { link, linkAlias, linkTag } from '@/modules/links/link.table'
import { linkImageObject } from '@/modules/links/link-image-object.table'
import { linkImageReferenced } from '@/modules/links/link-image-referenced.server'
import type { ExampleWorkspace } from './example-workspace'
import { member, invitation, inviteLink, organization } from './organization.table'
import { isRole } from './is-role'
import type { Role } from './permissions'

// Each list carries when its entries were created, which is the order clients show them in.
type Roster = {
  members: Array<{ id: string; userId: string; name: string; email: string; role: Role; createdAt: Date }>
  invitations: Array<{ id: string; email: string; role: string | null; expiresAt: Date; createdAt: Date }>
  links: Array<{ id: string; role: string; expiresAt: number; createdAt: number }>
}
export class OrganizationRepository extends Context.Service<
  OrganizationRepository,
  {
    // Pending invitations and invite links are read only for people who manage members.
    roster: (org: string, pending: boolean) => Effect.Effect<Roster, AppError>
    invite: (record: typeof inviteLink.$inferInsert, actor: AuditActor) => Effect.Effect<void, AppError>
    revoke: (org: string, id: string, actor: AuditActor) => Effect.Effect<boolean, AppError>
    // False while connected domains still hold provider resources.
    remove: (org: string, ownerId: string) => Effect.Effect<boolean, AppError>
    // The organization's name and the addresses of its owners and admins, who hear about background failures.
    alertRecipients: (org: string) => Effect.Effect<{ name: string; emails: string[] }, AppError>
    memberships: (
      userId: string,
    ) => Effect.Effect<
      Array<{ id: string; name: string; slug: string; role: string; defaultForUserId: string | null }>,
      AppError
    >
    invitePreview: (
      tokenHash: string,
    ) => Effect.Effect<
      | { organizationName: string; role: string; inviterName: string | null; inviterEmail: string | null }
      | undefined,
      AppError
    >
    // Null when the link is unusable; joined is false when the write boundary rejected it.
    joinByInvite: (
      tokenHash: string,
      userId: string,
    ) => Effect.Effect<{ organizationId: string; joined: boolean } | null, AppError>
    // All or none: a workspace never ends up with a partial example set.
    addExamples: (examples: ExampleWorkspace) => Effect.Effect<void, AppError>
    // Links go first: their domain cannot be deleted while they exist. Returns what was removed.
    removeExamples: (
      org: string,
      actor: AuditActor,
    ) => Effect.Effect<{ domains: string[]; links: string[] }, AppError>
  }
>()('hiko/OrganizationRepository') {}
const usable = (now: number) => and(isNull(inviteLink.revokedAt), gt(inviteLink.expiresAt, now))
const creator = alias(member, 'creator')
// An invite link works only while its creator can still manage members.
const creatorManages = (db: Database) =>
  exists(
    db
      .select()
      .from(creator)
      .where(
        and(
          eq(creator.organizationId, inviteLink.organizationId),
          eq(creator.userId, inviteLink.createdBy),
          inArray(creator.role, ['owner', 'admin']),
        ),
      ),
  )

export const organizationRepositoryD1 = (db: Database, appUrl?: string) =>
  Layer.succeed(OrganizationRepository, {
    addExamples: (examples) =>
      attempt(async () => {
        // One row per statement keeps each query below D1's 100-parameter limit.
        await db.batch([
          db.insert(domain).values(examples.domain),
          ...examples.links.map((record) => db.insert(link).values(record)),
          ...examples.tags.map((record) => db.insert(linkTag).values(record)),
          ...examples.aliases.map((record) => db.insert(linkAlias).values(record)),
        ])
      }),
    removeExamples: (org, actor) =>
      attempt(async () => {
        const examples = and(eq(domain.organizationId, org), eq(domain.provider, 'example'))
        const [, links, domains] = await db.batch([
          db.insert(audit).select(
            db
              .select(
                auditSelection(actor, 'domain.deleted', {
                  organizationId: domain.organizationId,
                  id: domain.id,
                  label: sql<string>`${domain.hostname} || ${domain.basePath}`.as('target_label'),
                }),
              )
              .from(domain)
              .where(examples),
          ),
          db
            .delete(link)
            .where(
              and(
                eq(link.organizationId, org),
                inArray(link.domainId, db.select({ id: domain.id }).from(domain).where(examples)),
              ),
            )
            .returning({ id: link.id }),
          db.delete(domain).where(examples).returning({ id: domain.id }),
        ])
        return { domains: domains.map((row) => row.id), links: links.map((row) => row.id) }
      }),
    alertRecipients: (org) =>
      attempt(async () => {
        const rows = await db
          .select({ name: organization.name, email: user.email })
          .from(member)
          .innerJoin(organization, eq(member.organizationId, organization.id))
          .innerJoin(user, eq(member.userId, user.id))
          .where(and(eq(member.organizationId, org), inArray(member.role, ['owner', 'admin'])))
        return { name: rows[0]?.name ?? '', emails: rows.map((row) => row.email) }
      }),
    memberships: (userId) =>
      attempt(() =>
        db
          .select({
            id: organization.id,
            name: organization.name,
            slug: organization.slug,
            role: member.role,
            defaultForUserId: organization.defaultForUserId,
          })
          .from(member)
          .innerJoin(organization, eq(member.organizationId, organization.id))
          .where(eq(member.userId, userId))
          .orderBy(asc(member.createdAt)),
      ),
    invitePreview: (tokenHash) =>
      attempt(() =>
        db
          .select({
            organizationName: organization.name,
            role: inviteLink.role,
            inviterName: user.name,
            inviterEmail: user.email,
          })
          .from(inviteLink)
          .innerJoin(organization, eq(inviteLink.organizationId, organization.id))
          .leftJoin(user, eq(inviteLink.createdBy, user.id))
          .where(and(eq(inviteLink.tokenHash, tokenHash), usable(Date.now()), creatorManages(db)))
          .get(),
      ),
    joinByInvite: (tokenHash, userId) =>
      attempt(async () => {
        const [record, person] = await Promise.all([
          db
            .select({ id: inviteLink.id, organizationId: inviteLink.organizationId })
            .from(inviteLink)
            .where(and(eq(inviteLink.tokenHash, tokenHash), usable(Date.now())))
            .get(),
          db.select({ name: user.name, email: user.email }).from(user).where(eq(user.id, userId)).get(),
        ])
        if (!record || !person) return null
        const now = Date.now()
        const memberId = crypto.randomUUID()
        const [, , joined] = await db.batch([
          // Recheck revocation, expiry and the creator's authority at the write boundary.
          // Existing members keep their role.
          db
            .insert(member)
            .select(
              db
                .select({
                  id: sql<string>`${memberId}`.as('id'),
                  organizationId: inviteLink.organizationId,
                  userId: sql<string>`${userId}`.as('user_id'),
                  role: inviteLink.role,
                  createdAt: sql<number>`${now}`.as('created_at'),
                })
                .from(inviteLink)
                .where(
                  and(
                    eq(inviteLink.id, record.id),
                    usable(now),
                    creatorManages(db),
                    notExists(
                      db
                        .select({ id: member.id })
                        .from(member)
                        .where(
                          and(
                            eq(member.organizationId, inviteLink.organizationId),
                            eq(member.userId, userId),
                          ),
                        ),
                    ),
                  ),
                ),
            )
            .onConflictDoNothing({ target: [member.organizationId, member.userId] }),
          // Audit only a membership this request created.
          db.insert(audit).select(
            db
              .select(
                auditSelection(
                  { type: 'user', id: userId, name: person.name || person.email },
                  'member.joined',
                  {
                    organizationId: member.organizationId,
                    id: member.id,
                    label: sql<string>`${person.email}`.as('target_label'),
                  },
                  { via: 'invite_link' },
                ),
              )
              .from(member)
              .where(eq(member.id, memberId)),
          ),
          db
            .select({ id: member.id })
            .from(member)
            .where(
              and(
                eq(member.organizationId, record.organizationId),
                eq(member.userId, userId),
                exists(
                  db
                    .select({ id: inviteLink.id })
                    .from(inviteLink)
                    .where(and(eq(inviteLink.id, record.id), usable(now), creatorManages(db))),
                ),
              ),
            ),
        ])
        return { organizationId: record.organizationId, joined: joined.length > 0 }
      }),
    roster: (org, pending) =>
      attempt(async () => ({
        members: (
          await db
            .select({
              id: member.id,
              userId: user.id,
              name: user.name,
              email: user.email,
              role: member.role,
              createdAt: member.createdAt,
            })
            .from(member)
            .innerJoin(user, eq(member.userId, user.id))
            .where(eq(member.organizationId, org))
        ).flatMap((person) => (isRole(person.role) ? [{ ...person, role: person.role }] : [])),
        invitations: !pending
          ? []
          : await db
              .select({
                id: invitation.id,
                email: invitation.email,
                role: invitation.role,
                expiresAt: invitation.expiresAt,
                createdAt: invitation.createdAt,
              })
              .from(invitation)
              .where(
                and(
                  eq(invitation.organizationId, org),
                  eq(invitation.status, 'pending'),
                  gt(invitation.expiresAt, new Date()),
                ),
              ),
        links: !pending
          ? []
          : await db
              .select({
                id: inviteLink.id,
                role: inviteLink.role,
                expiresAt: inviteLink.expiresAt,
                createdAt: inviteLink.createdAt,
              })
              .from(inviteLink)
              .where(and(eq(inviteLink.organizationId, org), usable(Date.now()), creatorManages(db))),
      })),
    invite: (record, actor) =>
      attempt(async () => {
        await db.batch([
          db.insert(inviteLink).values(record),
          db
            .insert(audit)
            .values(
              auditValues(
                record.organizationId,
                actor,
                'invite_link.created',
                { id: record.id, label: '' },
                { role: record.role },
              ),
            ),
        ])
      }),
    revoke: (org, id, actor) =>
      attempt(async () => {
        const now = Date.now()
        const active = and(
          eq(inviteLink.organizationId, org),
          eq(inviteLink.id, id),
          isNull(inviteLink.revokedAt),
        )
        // Audit only a link this request actually revokes.
        const [, revoked] = await db.batch([
          db.insert(audit).select(
            db
              .select(
                auditSelection(actor, 'invite_link.revoked', {
                  organizationId: inviteLink.organizationId,
                  id: inviteLink.id,
                  label: sql<string>`''`.as('target_label'),
                }),
              )
              .from(inviteLink)
              .where(active),
          ),
          db.update(inviteLink).set({ revokedAt: now }).where(active).returning({ id: inviteLink.id }),
        ])
        return revoked.length > 0
      }),
    remove: (org, ownerId) =>
      attempt(async () => {
        const current = await db
          .select({ defaultForUserId: organization.defaultForUserId })
          .from(organization)
          .where(eq(organization.id, org))
          .get()
        // The binding is fixed at creation, so this read cannot race the batch below.
        if (current?.defaultForUserId)
          throw new AppError({
            code: 'DEFAULT_ORGANIZATION_PROTECTED',
            message: 'A default organization cannot be deleted.',
            status: 409,
          })
        const owns = exists(
          db
            .select({ id: member.id })
            .from(member)
            .where(and(eq(member.organizationId, org), eq(member.userId, ownerId), eq(member.role, 'owner'))),
        )
        const removable = and(
          owns,
          notExists(
            db
              .select({ id: domain.id })
              .from(domain)
              .where(and(eq(domain.organizationId, org), ne(domain.provider, 'example'))),
          ),
        )
        const examples = and(eq(domain.organizationId, org), eq(domain.provider, 'example'))
        const [, , removed] = await db.batch([
          // Examples have no provider resources. Remove them only when this same batch may delete the organization.
          db
            .delete(link)
            .where(
              and(
                eq(link.organizationId, org),
                inArray(link.domainId, db.select({ id: domain.id }).from(domain).where(examples)),
                removable,
              ),
            ),
          db.delete(domain).where(and(examples, removable)),
          // Removing the organization also removes its memberships through foreign keys.
          db
            .delete(organization)
            .where(
              and(
                eq(organization.id, org),
                owns,
                notExists(db.select({ id: domain.id }).from(domain).where(eq(domain.organizationId, org))),
              ),
            )
            .returning({ id: organization.id }),
          db
            .update(session)
            .set({ activeOrganizationId: null })
            .where(
              and(
                eq(session.activeOrganizationId, org),
                notExists(
                  db.select({ id: organization.id }).from(organization).where(eq(organization.id, org)),
                ),
              ),
            ),
          // Uploaded images stop being served once no remaining link references them; maintenance removes their objects.
          db
            .update(linkImageObject)
            .set({ state: 'revoked' })
            .where(
              and(
                eq(linkImageObject.organizationId, org),
                notExists(
                  db.select({ id: organization.id }).from(organization).where(eq(organization.id, org)),
                ),
                appUrl ? notExists(linkImageReferenced(db, linkImageObject.key, appUrl)) : undefined,
              ),
            ),
        ])
        return removed.length > 0
      }),
  })
