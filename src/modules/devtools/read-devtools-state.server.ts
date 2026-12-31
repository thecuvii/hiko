import { asc, eq } from 'drizzle-orm'
import { Effect } from 'effect'
import { user } from '@/modules/auth/auth.table'
import { member, organization } from '@/modules/organizations/organization.table'
import { isRole } from '@/modules/organizations/is-role'
import { createDb } from '@/server/db.server'
import { attempt } from '@/server/attempt'
import { fail } from '@/server/fail'
import { devtoolsSeedIdentities } from './devtools-seed-identities'
import { devtoolsSeedOwner } from './devtools-seed-owner'
import { devtoolsMetadata } from './devtools-metadata'
import type { DevtoolsCounts, DevtoolsUser } from './devtools.types'

// Read persisted memberships, including the original local owner, rather than assuming fixture user ids.
export const readDevtoolsState = (env: Cloudflare.Env) =>
  Effect.gen(function* () {
    const db = createDb(env.DB)
    const org = yield* attempt(() =>
      db.select().from(organization).where(eq(organization.id, 'demo-northstar')).get(),
    )
    const metadata = org ? devtoolsMetadata(org.metadata) : null
    if (org && !metadata)
      return yield* fail('DEMO_CONFLICT', 'The demo organization id belongs to another workspace.', 409)
    const memberships = yield* attempt(() =>
      db
        .select({ id: user.id, name: user.name, email: user.email, role: member.role, memberId: member.id })
        .from(member)
        .innerJoin(user, eq(member.userId, user.id))
        .where(eq(member.organizationId, 'demo-northstar'))
        .orderBy(asc(member.createdAt), asc(member.id)),
    )
    const owner =
      memberships.find((item) => item.memberId === 'demo-member-owner' && item.role === 'owner') ??
      memberships.find((item) => item.role === 'owner') ??
      null
    const people = [
      ...(owner ? [owner] : []),
      ...[devtoolsSeedOwner(), ...devtoolsSeedIdentities().teammates].flatMap((fixture) =>
        memberships.filter(
          (person) => person.id !== owner?.id && person.email.toLowerCase() === fixture.email,
        ),
      ),
    ]
    const users: DevtoolsUser[] = people.flatMap((person) =>
      isRole(person.role)
        ? [{ id: person.id, name: person.name, email: person.email, role: person.role }]
        : [],
    )
    const counts = yield* attempt(
      () =>
        env.DB.prepare(`SELECT
          (SELECT COUNT(*) FROM link WHERE organization_id = ?1) AS links,
          (SELECT COUNT(*) FROM domain WHERE organization_id = ?1) AS domains,
          (SELECT COUNT(*) FROM member WHERE organization_id = ?1) AS members,
          (SELECT COUNT(*) FROM utm_template WHERE organization_id = ?1) AS templates,
          (SELECT COUNT(*) FROM audit WHERE organization_id = ?1) AS activity,
          (SELECT COUNT(*) FROM invitation WHERE organization_id = ?1) AS invitations,
          (SELECT COUNT(*) FROM api_key WHERE organization_id = ?1) AS keys,
          (SELECT COUNT(*) FROM link_alias WHERE organization_id = ?1) AS aliases,
          (SELECT COUNT(*) FROM invite_link WHERE organization_id = ?1) AS inviteLinks,
          (SELECT COUNT(*) FROM analytics_share WHERE organization_id = ?1) AS shares,
          (SELECT COUNT(*) FROM domain_check WHERE organization_id = ?1) AS checks,
          (SELECT COUNT(*) FROM link_tag WHERE organization_id = ?1) AS tags`)
          .bind('demo-northstar')
          .first<DevtoolsCounts>(),
      'Could not read the demo data. Initialize the local database first.',
    )
    if (!counts) return yield* fail('DEMO_UNAVAILABLE', 'Could not read the demo data.', 503)
    return { owner, users, counts, ready: metadata?.localDemoReady === true && owner !== null }
  })
