import { Link, useMatchRoute } from '@tanstack/react-router'
import { AnalyticsIcon } from '@/components/icons/analytics-icon'
import { DomainsIcon } from '@/components/icons/domains-icon'
import { HomeIcon } from '@/components/icons/home-icon'
import { LinksIcon } from '@/components/icons/links-icon'
import { LiveIcon } from '@/components/icons/live-icon'
import { SettingsIcon } from '@/components/icons/settings-icon'
import { SidebarContent } from '@/components/ui/sidebar-content'
import { SidebarGroup } from '@/components/ui/sidebar-group'
import { SidebarGroupLabel } from '@/components/ui/sidebar-group-label'
import { SidebarMenuButton } from '@/components/ui/sidebar-menu-button'
import { SidebarMenuItem } from '@/components/ui/sidebar-menu-item'
import { SidebarMenuSub } from '@/components/ui/sidebar-menu-sub'
import { SettingsNavLink } from './settings-nav-link'
import { useOrganizationId } from './use-organization-id'

const groups = [
  {
    label: 'Workspace',
    items: [
      { to: '/org/$orgId', label: 'Home', Icon: HomeIcon, exact: true },
      { to: '/org/$orgId/links', label: 'Links', Icon: LinksIcon },
      { to: '/org/$orgId/domains', label: 'Domains', Icon: DomainsIcon },
      { to: '/org/$orgId/analytics', label: 'Analytics', Icon: AnalyticsIcon },
      { to: '/org/$orgId/live', label: 'Live', Icon: LiveIcon, live: true },
    ],
  },
  {
    label: 'Organization',
    items: [{ to: '/org/$orgId/settings', label: 'Settings', Icon: SettingsIcon, settings: true }],
  },
] as const

// Each page is listed only for roles that may use it.
const settingsPages = [
  { to: '/org/$orgId/settings', label: 'General' },
  { to: '/org/$orgId/settings/members', label: 'Members', permission: 'members:read' },
  { to: '/org/$orgId/settings/api-keys', label: 'API keys', permission: 'keys:write' },
  { to: '/org/$orgId/settings/audit', label: 'Audit', permission: 'audit:read' },
  { to: '/org/$orgId/settings/account', label: 'Account' },
] as const

// Settings opens its sub-pages beneath it while one of them is shown; the current page's icon is filled.
export function WorkspaceNav() {
  const organizationId = useOrganizationId()
  const matchRoute = useMatchRoute()
  return (
    <SidebarContent aria-label="Workspace navigation">
      {groups.map((group) => (
        <SidebarGroup key={group.label}>
          <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
          {group.items.map(({ to, label, Icon, ...item }) => {
            // Home is current only on itself; every other page also covers the pages beneath it.
            const exact = 'exact' in item
            const current = Boolean(matchRoute({ to, fuzzy: !exact }))
            const expanded = 'settings' in item && current
            const live = 'live' in item
            return (
              <SidebarMenuItem key={to}>
                <SidebarMenuButton
                  icon={<Icon filled={current && !expanded} />}
                  expanded={expanded}
                  render={
                    <Link
                      to={to}
                      params={{ orgId: organizationId }}
                      search={{}}
                      activeOptions={{ includeSearch: false, exact }}
                      target={live ? '_blank' : undefined}
                      rel={live ? 'noopener' : undefined}
                      title={live ? 'Open Live in a new tab' : undefined}
                      aria-label={live ? 'Live, opens in a new tab' : undefined}
                    />
                  }
                >
                  {label}
                </SidebarMenuButton>
                {expanded && (
                  <SidebarMenuSub aria-label="Settings navigation">
                    {settingsPages.map((page) => (
                      <SettingsNavLink
                        key={page.to}
                        to={page.to}
                        label={page.label}
                        permission={'permission' in page ? page.permission : undefined}
                      />
                    ))}
                  </SidebarMenuSub>
                )}
              </SidebarMenuItem>
            )
          })}
        </SidebarGroup>
      ))}
    </SidebarContent>
  )
}
