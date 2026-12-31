import { ApiKeyIcon } from '@/components/icons/api-key-icon'
import { AnalyticsIcon } from '@/components/icons/analytics-icon'
import { DomainsIcon } from '@/components/icons/domains-icon'
import { ImageIcon } from '@/components/icons/image-icon'
import { InvitationIcon } from '@/components/icons/invitation-icon'
import { InviteLinkIcon } from '@/components/icons/invite-link-icon'
import { LinksIcon } from '@/components/icons/links-icon'
import { OrganizationIcon } from '@/components/icons/organization-icon'
import { PersonIcon } from '@/components/icons/person-icon'
import { UtmTemplateIcon } from '@/components/icons/utm-template-icon'
import type { AuditCategory } from './audit-categories'

export const auditCategoryDisplay: Record<AuditCategory, { label: string; icon: typeof LinksIcon }> = {
  link: { label: 'Links', icon: LinksIcon },
  link_image: { label: 'Images', icon: ImageIcon },
  utm_template: { label: 'UTM templates', icon: UtmTemplateIcon },
  analytics_share: { label: 'Analytics shares', icon: AnalyticsIcon },
  domain: { label: 'Domains', icon: DomainsIcon },
  member: { label: 'Members', icon: PersonIcon },
  invitation: { label: 'Invitations', icon: InvitationIcon },
  invite_link: { label: 'Invite links', icon: InviteLinkIcon },
  api_key: { label: 'API keys', icon: ApiKeyIcon },
  organization: { label: 'Organization', icon: OrganizationIcon },
}
