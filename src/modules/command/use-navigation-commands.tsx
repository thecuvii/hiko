import { useNavigate } from '@tanstack/react-router'
import { AccountIcon } from '@/components/icons/account-icon'
import { AnalyticsIcon } from '@/components/icons/analytics-icon'
import { ApiKeyIcon } from '@/components/icons/api-key-icon'
import { AuditIcon } from '@/components/icons/audit-icon'
import { DomainsIcon } from '@/components/icons/domains-icon'
import { HomeIcon } from '@/components/icons/home-icon'
import { LinksIcon } from '@/components/icons/links-icon'
import { LiveIcon } from '@/components/icons/live-icon'
import { PersonIcon } from '@/components/icons/person-icon'
import { SettingsIcon } from '@/components/icons/settings-icon'
import { hasPermission } from '@/modules/organizations/has-permission'
import { organizations } from '@/modules/organizations/organizations'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import type { CommandEntry } from './command-entry'
import { commandPages } from './command-pages'
import type { CommandPageKey } from './command-pages'

const icons: Record<CommandPageKey, typeof HomeIcon> = {
  home: HomeIcon,
  links: LinksIcon,
  domains: DomainsIcon,
  analytics: AnalyticsIcon,
  live: LiveIcon,
  settings: SettingsIcon,
  members: PersonIcon,
  'api-keys': ApiKeyIcon,
  audit: AuditIcon,
  account: AccountIcon,
}

// Every page the person may open, each listed only for roles that may use it. Entry ids are page:<key>.
export function useNavigationCommands(): CommandEntry[] {
  const orgId = useOrganizationId()
  const role = organizations.useCurrent().role
  const navigate = useNavigate()
  return commandPages
    .filter((page) => !('permission' in page) || hasPermission(role, page.permission))
    .map((page): CommandEntry => {
      const Icon = icons[page.key]
      const shared = {
        id: `page:${page.key}`,
        label: page.label,
        hint: page.hint,
        icon: <Icon />,
        keywords: 'keywords' in page ? page.keywords : undefined,
      }
      if (page.key === 'live') {
        return {
          ...shared,
          link: { to: '/org/$orgId/live', params: { orgId }, search: {} },
        }
      }
      return {
        ...shared,
        run: () => void navigate({ to: page.to, params: { orgId } }),
      }
    })
}
