import { and, eq, notExists, sql } from 'drizzle-orm'
import { Effect } from 'effect'
import { analyticsShare } from '@/modules/analytics/analytics-share.table'
import { apiKey } from '@/modules/api-keys/api-key.table'
import { audit } from '@/modules/audit/audit.table'
import { domain, domainCheck } from '@/modules/domains/domain.table'
import { domainAddressAvailable } from '@/modules/domains/domain-address-available'
import { domainInsertSelection } from '@/modules/domains/domain-insert-selection'
import { link, linkAlias, linkTag } from '@/modules/links/link.table'
import { invitation, inviteLink, organization } from '@/modules/organizations/organization.table'
import { utmTemplate } from '@/modules/utm-templates/utm-template.table'
import { attempt } from '@/server/attempt'
import { createDb } from '@/server/db.server'
import { fail } from '@/server/fail'
import { devtoolsEnabled } from './devtools-enabled'
import { inspectDevtoolsFixtureConflicts } from './inspect-devtools-fixture-conflicts.server'
import { readDevtoolsState } from './read-devtools-state.server'
import type { DevtoolsFixturePlan } from './devtools-fixture.types'

export const seedDevtools = (env: Cloudflare.Env, plan: DevtoolsFixturePlan) =>
  Effect.gen(function* () {
    if (!devtoolsEnabled(env)) return yield* fail('NOT_FOUND', 'Not found.', 404)
    const state = yield* readDevtoolsState(env)
    if (state.owner?.id !== plan.ownerId)
      return yield* fail(
        'DEVTOOLS_CONFLICT',
        'The dedicated demo workspace must belong to its current owner.',
        409,
      )
    yield* inspectDevtoolsFixtureConflicts(env, plan)
    const db = createDb(env.DB)

    // Every query inserts one typed row, keeping well below D1's 100-parameter limit.
    // Each address is claimed atomically, while existing fixture IDs remain untouched.
    const domains = plan.domains.map((record) =>
      db.insert(domain).select(
        db
          .select(domainInsertSelection(record))
          .from(organization)
          .where(
            and(
              eq(organization.id, plan.organizationId),
              notExists(db.select({ id: domain.id }).from(domain).where(eq(domain.id, record.id))),
              domainAddressAvailable(record.hostname, record.basePath ?? ''),
            ),
          ),
      ),
    )

    const links = plan.links.flatMap((record) => [
      db.insert(link).values(record).onConflictDoNothing({ target: link.id }),
      ...plan.tags
        .filter((tag) => tag.linkId === record.id)
        .map((tag) =>
          db
            .insert(linkTag)
            .select(
              db
                .select({
                  linkId: link.id,
                  organizationId: link.organizationId,
                  tag: sql<string>`${tag.tag}`.as('tag'),
                })
                .from(link)
                .where(
                  and(
                    eq(link.id, record.id),
                    eq(link.organizationId, plan.organizationId),
                    eq(link.createdAt, record.createdAt),
                    // Only this creation's new tags are added; an older audit may remain after a link was deleted.
                    notExists(
                      db
                        .select({ id: audit.id })
                        .from(audit)
                        .where(
                          and(
                            eq(audit.organizationId, plan.organizationId),
                            eq(audit.targetId, record.id),
                            eq(audit.action, 'link.created'),
                            eq(audit.createdAt, record.createdAt),
                          ),
                        ),
                    ),
                  ),
                ),
            )
            .onConflictDoNothing({ target: [linkTag.linkId, linkTag.tag] }),
        ),
    ])

    const audits = plan.audits.map((record) =>
      record.action === 'invitation.sent'
        ? db
            .insert(audit)
            .select(
              db
                .select({
                  id: sql<string>`${record.id}`.as('id'),
                  organizationId: sql<string>`${record.organizationId}`.as('organization_id'),
                  actorType: sql<'user'>`'user'`.as('actor_type'),
                  actorId: sql<string>`${record.actorId ?? ''}`.as('actor_id'),
                  actorName: sql<string>`${record.actorName ?? ''}`.as('actor_name'),
                  action: sql<string>`${record.action}`.as('action'),
                  targetId: sql<string>`${record.targetId}`.as('target_id'),
                  targetLabel: sql<string>`${record.targetLabel ?? ''}`.as('target_label'),
                  details: sql<
                    NonNullable<typeof record.details>
                  >`${sql.param(record.details ?? {}, audit.details)}`.as('details'),
                  createdAt: sql<number>`${record.createdAt}`.as('created_at'),
                })
                .from(invitation)
                .where(
                  and(
                    eq(invitation.id, record.targetId),
                    eq(invitation.organizationId, plan.organizationId),
                    notExists(
                      db
                        .select({ id: audit.id })
                        .from(audit)
                        .where(
                          and(
                            eq(audit.organizationId, plan.organizationId),
                            eq(audit.targetId, record.targetId),
                            eq(audit.action, 'invitation.sent'),
                          ),
                        ),
                    ),
                  ),
                ),
            )
            .onConflictDoNothing({ target: audit.id })
        : db.insert(audit).values(record).onConflictDoNothing({ target: audit.id }),
    )

    const [firstDomain, ...remainingDomains] = domains
    if (!firstDomain)
      return yield* fail('DEVTOOLS_INCOMPLETE', 'The fixture plan must include a demo domain.', 503)
    // D1 commits the complete product graph together or rolls it all back.
    yield* attempt(() =>
      db.batch([
        firstDomain,
        ...remainingDomains,
        ...plan.checks.map((record) =>
          db.insert(domainCheck).values(record).onConflictDoNothing({ target: domainCheck.id }),
        ),
        ...links,
        ...plan.templates.map((record) =>
          db.insert(utmTemplate).values(record).onConflictDoNothing({ target: utmTemplate.id }),
        ),
        ...plan.keys.map((record) =>
          db.insert(apiKey).values(record).onConflictDoNothing({ target: apiKey.id }),
        ),
        ...plan.aliases.map((record) =>
          db
            .insert(linkAlias)
            .values(record)
            .onConflictDoNothing({ target: [linkAlias.domainId, linkAlias.slug] }),
        ),
        ...plan.inviteLinks.map((record) =>
          db.insert(inviteLink).values(record).onConflictDoNothing({ target: inviteLink.id }),
        ),
        ...plan.shares.map((record) =>
          db.insert(analyticsShare).values(record).onConflictDoNothing({ target: analyticsShare.id }),
        ),
        ...audits,
      ]),
    )
  })
