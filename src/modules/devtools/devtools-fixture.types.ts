import type { analyticsShare } from '@/modules/analytics/analytics-share.table'
import type { apiKey } from '@/modules/api-keys/api-key.table'
import type { audit } from '@/modules/audit/audit.table'
import type { domain, domainCheck } from '@/modules/domains/domain.table'
import type { link, linkAlias, linkTag } from '@/modules/links/link.table'
import type { inviteLink } from '@/modules/organizations/organization.table'
import type { utmTemplate } from '@/modules/utm-templates/utm-template.table'

export type DevtoolsFixtureDomainKey = 'go' | 'docs' | 'events' | 'app'

export type DevtoolsFixtureDomain = {
  id: DevtoolsFixtureDomainKey
  hostname: string
  basePath: string
  provider: typeof domain.$inferInsert.provider
  ageDays: number
  failedCheckDaysAgo?: readonly number[]
} & ({ state: 'active' | 'pending' } | { state: 'paused'; pausedDaysAgo: number })

export type DevtoolsFixtureLink = {
  slug: string
  domain: DevtoolsFixtureDomainKey
  title: string
  destination: string
  note: string
  tags: readonly string[]
  ageDays: number
  trafficWeight: number
  trafficPattern:
    | 'default'
    | 'product-hunt'
    | 'changelog'
    | 'download'
    | 'ios'
    | 'android'
    | 'onboarding-mobile'
  campaign?: string
  source?: string
  medium?: string
  archivedDaysAgo?: number
  expiresInDays?: number
  status?: 'missing' | 'failing' | 'unreachable'
  ios?: string
  android?: string
  geo?: Readonly<Record<string, string>>
}

export type DevtoolsFixturePerson = { id: string; name: string }

export type DevtoolsFixtureInvitation = {
  id: string
  email: string
  role: string | null
  inviterId: string
  inviterName: string
  createdAt: number
}

export type DevtoolsFixturePlan = {
  organizationId: 'demo-northstar'
  ownerId: string
  domains: Array<typeof domain.$inferInsert>
  checks: Array<typeof domainCheck.$inferInsert>
  links: Array<typeof link.$inferInsert>
  tags: Array<typeof linkTag.$inferInsert>
  templates: Array<typeof utmTemplate.$inferInsert>
  audits: Array<typeof audit.$inferInsert>
  keys: Array<typeof apiKey.$inferInsert>
  aliases: Array<typeof linkAlias.$inferInsert>
  inviteLinks: Array<typeof inviteLink.$inferInsert>
  shares: Array<typeof analyticsShare.$inferInsert>
}
