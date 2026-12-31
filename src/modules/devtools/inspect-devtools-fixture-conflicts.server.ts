import { and, eq, inArray } from 'drizzle-orm'
import { Effect } from 'effect'
import { analyticsShare } from '@/modules/analytics/analytics-share.table'
import { apiKey } from '@/modules/api-keys/api-key.table'
import { audit } from '@/modules/audit/audit.table'
import { domain, domainCheck } from '@/modules/domains/domain.table'
import { link, linkAlias } from '@/modules/links/link.table'
import { inviteLink } from '@/modules/organizations/organization.table'
import { utmTemplate } from '@/modules/utm-templates/utm-template.table'
import { attempt } from '@/server/attempt'
import { createDb } from '@/server/db.server'
import { fail } from '@/server/fail'
import type { DevtoolsFixturePlan } from './devtools-fixture.types'

// Product keys remain typed rows; validation never reconstructs identities from generated SQL.
export const inspectDevtoolsFixtureConflicts = (env: Cloudflare.Env, plan: DevtoolsFixturePlan) =>
  Effect.gen(function* () {
    const db = createDb(env.DB)
    const tables = [
      [domain, plan.domains],
      [domainCheck, plan.checks],
      [link, plan.links],
      [utmTemplate, plan.templates],
      [audit, plan.audits],
      [apiKey, plan.keys],
      [inviteLink, plan.inviteLinks],
      [analyticsShare, plan.shares],
    ] as const
    const groups = yield* attempt(() =>
      Promise.all(
        tables.map(async ([table, records]) => {
          const queries = []
          // D1 accepts at most 100 bound parameters in one query.
          for (let offset = 0; offset < records.length; offset += 100)
            queries.push(
              db
                .select({ id: table.id, organizationId: table.organizationId })
                .from(table)
                .where(
                  inArray(
                    table.id,
                    records.slice(offset, offset + 100).map((record) => record.id),
                  ),
                ),
            )
          return { table, rows: (await Promise.all(queries)).flat() }
        }),
      ),
    )
    if (groups.some((group) => group.rows.some((record) => record.organizationId !== plan.organizationId)))
      return yield* fail(
        'DEVTOOLS_CONFLICT',
        'A fixture ID belongs to another workspace. No data was changed.',
        409,
      )
    const exists = (table: (typeof tables)[number][0], id: string) =>
      groups.some((group) => group.table === table && group.rows.some((record) => record.id === id))
    const [domains, defaults, links, aliases, templates, keys, invitations] = yield* attempt(() =>
      Promise.all([
        db
          .select()
          .from(domain)
          .where(
            inArray(
              domain.hostname,
              plan.domains.map((record) => record.hostname),
            ),
          ),
        db
          .select()
          .from(domain)
          .where(and(eq(domain.organizationId, plan.organizationId), eq(domain.isDefault, true))),
        db
          .select()
          .from(link)
          .where(
            inArray(
              link.domainId,
              plan.domains.map((record) => record.id),
            ),
          ),
        db
          .select()
          .from(linkAlias)
          .where(
            inArray(
              linkAlias.domainId,
              plan.domains.map((record) => record.id),
            ),
          ),
        db
          .select()
          .from(utmTemplate)
          .where(
            and(
              eq(utmTemplate.organizationId, plan.organizationId),
              inArray(
                utmTemplate.name,
                plan.templates.map((record) => record.name),
              ),
            ),
          ),
        db
          .select()
          .from(apiKey)
          .where(
            inArray(
              apiKey.tokenHash,
              plan.keys.map((record) => record.tokenHash),
            ),
          ),
        db
          .select()
          .from(inviteLink)
          .where(
            inArray(
              inviteLink.tokenHash,
              plan.inviteLinks.map((record) => record.tokenHash),
            ),
          ),
      ]),
    )
    const overlappingDomain = plan.domains.some(
      (record) =>
        !exists(domain, record.id) &&
        domains.some(
          (existing) =>
            existing.hostname === record.hostname &&
            (!existing.basePath ||
              !record.basePath ||
              existing.basePath === record.basePath ||
              existing.basePath.startsWith(`${record.basePath}/`) ||
              record.basePath.startsWith(`${existing.basePath}/`)),
        ),
    )
    const occupiedDefault =
      defaults.length > 0 && plan.domains.some((record) => record.isDefault && !exists(domain, record.id))
    const occupiedSlug = plan.links.some(
      (record) =>
        !exists(link, record.id) &&
        (links.some((existing) => existing.domainId === record.domainId && existing.slug === record.slug) ||
          aliases.some((existing) => existing.domainId === record.domainId && existing.slug === record.slug)),
    )
    const foreignAlias = plan.aliases.some((record) =>
      aliases.some(
        (existing) =>
          existing.domainId === record.domainId &&
          existing.slug === record.slug &&
          existing.organizationId !== plan.organizationId,
      ),
    )
    const occupiedAlias = plan.aliases.some(
      (record) =>
        !aliases.some((existing) => existing.domainId === record.domainId && existing.slug === record.slug) &&
        links.some((existing) => existing.domainId === record.domainId && existing.slug === record.slug),
    )
    const occupiedTemplate = plan.templates.some(
      (record) =>
        !exists(utmTemplate, record.id) && templates.some((existing) => existing.name === record.name),
    )
    const occupiedKey = plan.keys.some(
      (record) =>
        !exists(apiKey, record.id) && keys.some((existing) => existing.tokenHash === record.tokenHash),
    )
    const occupiedInvitation = plan.inviteLinks.some(
      (record) =>
        !exists(inviteLink, record.id) &&
        invitations.some((existing) => existing.tokenHash === record.tokenHash),
    )
    if (
      overlappingDomain ||
      occupiedDefault ||
      occupiedSlug ||
      foreignAlias ||
      occupiedAlias ||
      occupiedTemplate ||
      occupiedKey ||
      occupiedInvitation
    )
      return yield* fail(
        'DEVTOOLS_CONFLICT',
        'A fixture address or key is already in use. No data was changed.',
        409,
      )
  })
