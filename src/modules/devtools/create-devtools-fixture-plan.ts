import type { AuditDetails } from '@/modules/audit/audit-details'
import { devtoolsFixtureCatalog } from './devtools-fixture-catalog'
import type {
  DevtoolsFixtureInvitation,
  DevtoolsFixturePerson,
  DevtoolsFixturePlan,
} from './devtools-fixture.types'

const day = 86_400_000

export function createDevtoolsFixturePlan(
  owner: DevtoolsFixturePerson,
  teammates: DevtoolsFixturePerson[],
  invitations: DevtoolsFixtureInvitation[],
  now: number,
): DevtoolsFixturePlan {
  const catalog = devtoolsFixtureCatalog()
  const organizationId = catalog.organizationId
  const plan: DevtoolsFixturePlan = {
    organizationId,
    ownerId: owner.id,
    domains: [],
    checks: [],
    links: [],
    tags: [],
    templates: [],
    audits: [],
    keys: [],
    aliases: [],
    inviteLinks: [],
    shares: [],
  }
  const actors = [owner, ...teammates]
  const addAudit = (
    id: string,
    actor: DevtoolsFixturePerson,
    action: string,
    targetId: string,
    targetLabel: string,
    createdAt: number,
    details: AuditDetails = {},
  ) =>
    plan.audits.push({
      id,
      organizationId,
      actorType: 'user',
      actorId: actor.id,
      actorName: actor.name,
      action,
      targetId,
      targetLabel,
      details,
      createdAt,
    })

  for (const [index, record] of catalog.domains.entries()) {
    const pending = record.state === 'pending'
    const paused = record.state === 'paused'
    const domainId = `demo-domain-${record.id}`
    plan.domains.push({
      id: domainId,
      organizationId,
      hostname: record.hostname,
      basePath: record.basePath,
      provider: record.provider,
      ownershipToken: `local-demo-${record.id}-verification-only`,
      ownershipVerified: !pending,
      dnsStatus: pending ? 'pending' : 'active',
      tlsStatus: pending ? 'pending' : 'active',
      providerStatus: pending ? 'pending' : 'active',
      validationRecords: pending
        ? [
            {
              type: 'TXT',
              name: '_acme-challenge.app.northstar.example',
              value: 'local-demo-certificate-validation',
            },
          ]
        : [],
      enabled: !paused,
      isDefault: record.id === 'go',
      fallbackUrl: record.id === 'go' ? 'https://northstar.example' : null,
      alert: null,
      nextCheckAt: now + 365 * day,
      lastCheckedAt: now - (paused ? record.pausedDaysAgo * day : 12 * 60_000),
      createdAt: now - record.ageDays * day,
    })
    for (let offset = Math.min(29, record.ageDays - 1); offset >= 0; offset--) {
      if (paused && offset < record.pausedDaysAgo) continue
      const failed = record.failedCheckDaysAgo.includes(offset)
      plan.checks.push({
        id: `demo-check-${record.id}-${offset}`,
        domainId,
        organizationId,
        checkedAt: now - offset * day - 12 * 60_000,
        outcome: pending ? 'pending' : failed ? 'failed' : 'ok',
        reason: failed ? 'HTTPS_UNREACHABLE' : null,
      })
    }
    addAudit(
      `demo-audit-domain-${record.id}`,
      owner,
      paused ? 'domain.paused' : 'domain.connected',
      domainId,
      record.hostname + record.basePath,
      now - (paused ? record.pausedDaysAgo : record.ageDays) * day + index * 3_600_000,
    )
  }

  for (const [index, record] of catalog.links.entries()) {
    const actor = actors[index % actors.length]
    const id = `demo-link-${record.slug}`
    const createdAt = now - record.ageDays * day
    const routed = Boolean(record.ios || record.android || Object.keys(record.geo).length)
    const archivedAt = record.archivedDaysAgo === undefined ? null : now - record.archivedDaysAgo * day
    plan.links.push({
      id,
      organizationId,
      domainId: `demo-domain-${record.domain}`,
      slug: record.slug,
      destination: record.destination,
      title: record.title,
      note: record.note,
      ios: record.ios ?? null,
      android: record.android ?? null,
      geo: { ...record.geo },
      preview: { title: record.title, description: record.note.split('. ')[0] + '.', image: null },
      archivedAt,
      expiresAt: record.expiresInDays === undefined ? null : now + record.expiresInDays * day,
      destinationStatus: record.status ?? 'ok',
      destinationCheckedAt: now - 30 * 60_000,
      destinationFailure: record.status ? 'default' : null,
      destinationAlert: record.status ? 'sent' : null,
      createdByType: 'user',
      createdById: actor.id,
      createdByName: actor.name,
      version: routed ? 3 : archivedAt ? 2 : 1,
      createdAt,
      updatedAt: routed ? now - day : createdAt,
    })
    plan.tags.push(...record.tags.map((tag) => ({ linkId: id, organizationId, tag })))
    addAudit(`demo-audit-created-${record.slug}`, actor, 'link.created', id, record.title, createdAt)
    if (archivedAt || routed)
      addAudit(
        `demo-audit-changed-${record.slug}`,
        actor,
        archivedAt ? 'link.archived' : 'link.updated',
        id,
        record.title,
        archivedAt ?? now - day,
        archivedAt ? {} : { changes: record.ios || record.android ? ['ios', 'android'] : ['geo', 'preview'] },
      )
  }

  for (const record of catalog.templates) {
    const id = `demo-utm-${record.id}`
    const createdAt = now - record.ageDays * day
    plan.templates.push({
      id,
      organizationId,
      name: record.name,
      source: record.source,
      medium: record.medium,
      campaign: record.campaign,
      content: record.content,
      term: '',
      version: 1,
      createdAt,
      updatedAt: createdAt,
    })
    addAudit(`demo-audit-utm-${record.id}`, teammates[0], 'utm_template.created', id, record.name, createdAt)
  }
  for (const invitation of invitations)
    addAudit(
      `demo-audit-${invitation.id}`,
      { id: invitation.inviterId, name: invitation.inviterName },
      'invitation.sent',
      invitation.id,
      invitation.email,
      invitation.createdAt,
      invitation.role === null ? {} : { role: invitation.role },
    )
  addAudit(
    'demo-audit-organization-created',
    owner,
    'organization.created',
    organizationId,
    'Northstar Studio',
    now - 120 * day,
  )

  for (const record of catalog.keys) {
    const id = `demo-key-${record.id}`
    const revokedAt = record.revokedDaysAgo === null ? null : now - record.revokedDaysAgo * day
    plan.keys.push({
      id,
      organizationId,
      name: record.name,
      prefix: 'hiko_demo',
      // Deliberately not a SHA-256 digest: these fixture records contain no usable credential.
      tokenHash: `devtools-unusable-${id}`,
      scopes: [...record.scopes],
      createdBy: owner.id,
      createdAt: now - 30 * day,
      expiresAt: record.expiresInDays === null ? null : now + record.expiresInDays * day,
      revokedAt,
      lastUsedAt: now - record.lastUsedMinutesAgo * 60_000,
    })
    addAudit(
      `demo-audit-key-${record.id}`,
      owner,
      revokedAt ? 'api_key.revoked' : 'api_key.created',
      id,
      record.name,
      revokedAt ?? now - 30 * day,
    )
  }
  for (const record of catalog.aliases)
    plan.aliases.push({
      domainId: `demo-domain-${record.domain}`,
      slug: record.slug,
      linkId: `demo-link-${record.link}`,
      organizationId,
      createdAt: now - day,
    })
  for (const record of catalog.inviteLinks) {
    const id = `demo-invite-link-${record.id}`
    const revokedAt = record.revokedDaysAgo === null ? null : now - record.revokedDaysAgo * day
    plan.inviteLinks.push({
      id,
      organizationId,
      tokenHash: `devtools-unusable-invite-${record.id}`,
      role: record.role,
      createdBy: owner.id,
      createdAt: now - 3 * day,
      expiresAt: now + record.expiresInDays * day,
      revokedAt,
    })
    addAudit(
      `demo-audit-invite-link-${record.id}`,
      owner,
      revokedAt ? 'invite_link.revoked' : 'invite_link.created',
      id,
      '',
      revokedAt ?? now - 3 * day,
      revokedAt ? {} : { role: record.role },
    )
  }
  for (const record of catalog.shares) {
    const id = `demo-analytics-share-${record.id}`
    const revokedAt = record.revokedDaysAgo === null ? null : now - record.revokedDaysAgo * day
    plan.shares.push({
      id,
      organizationId,
      filter: { range: '7d', tz: 'UTC', ...(record.linkId ? { linkId: record.linkId } : {}) },
      scope: { domain: null, link: record.title, timeZone: 'UTC', bots: false, filters: [] },
      window: { start: Math.floor(now / day) * day - 6 * day, end: now, bucket: 'day' },
      createdAt: now - 2 * day,
      expiresAt: now + record.expiresInDays * day,
      revokedAt,
    })
    addAudit(
      `demo-audit-analytics-share-${record.id}`,
      owner,
      revokedAt ? 'analytics_share.revoked' : 'analytics_share.created',
      id,
      'Analytics report',
      revokedAt ?? now - 2 * day,
    )
  }
  return plan
}
