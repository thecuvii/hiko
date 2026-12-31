import * as stylex from '@stylexjs/stylex'
import { AnalyticsIcon } from '@/components/icons/analytics-icon'
import { DomainsIcon } from '@/components/icons/domains-icon'
import { LinksIcon } from '@/components/icons/links-icon'
import { MoreIcon } from '@/components/icons/more-icon'
import { SettingsIcon } from '@/components/icons/settings-icon'
import { Avatar } from './avatar'
import { AvatarFallback } from './avatar-fallback'
import { initial } from './initial'
import { Sidebar } from './sidebar'
import { SidebarContent } from './sidebar-content'
import { SidebarFooter } from './sidebar-footer'
import { SidebarGroup } from './sidebar-group'
import { SidebarGroupLabel } from './sidebar-group-label'
import { SidebarHeader } from './sidebar-header'
import { SidebarMenuButton } from './sidebar-menu-button'
import { SidebarMenuItem } from './sidebar-menu-item'
import { SidebarMenuSub } from './sidebar-menu-sub'
import { SidebarMenuSubButton } from './sidebar-menu-sub-button'
import { SidebarSeparator } from './sidebar-separator'

export default function SidebarPreview() {
  return (
    <div {...stylex.props(styles.frame)}>
      <Sidebar xstyle={styles.sidebar}>
        <SidebarHeader>
          <SidebarMenuButton size="lg">
            <Avatar shape="square">
              <AvatarFallback>{initial('Example Inc')}</AvatarFallback>
            </Avatar>
            <span {...stylex.props(styles.grow)}>Example Inc</span>
            <MoreIcon />
          </SidebarMenuButton>
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarContent aria-label="Example navigation">
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenuButton render={<a href="#links" aria-current="page" />} icon={<LinksIcon filled />}>
              Links
            </SidebarMenuButton>
            <SidebarMenuButton render={<a href="#domains" />} icon={<DomainsIcon />}>
              Domains
            </SidebarMenuButton>
            <SidebarMenuButton render={<a href="#analytics" />} icon={<AnalyticsIcon />}>
              Analytics
            </SidebarMenuButton>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Organization</SidebarGroupLabel>
            <SidebarMenuItem>
              <SidebarMenuButton
                render={<a href="#settings" aria-current="page" />}
                icon={<SettingsIcon />}
                expanded
              >
                Settings
              </SidebarMenuButton>
              <SidebarMenuSub aria-label="Settings navigation">
                <SidebarMenuSubButton href="#general" aria-current="page">
                  General
                </SidebarMenuSubButton>
                <SidebarMenuSubButton href="#members">Members</SidebarMenuSubButton>
              </SidebarMenuSub>
            </SidebarMenuItem>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarSeparator />
          <SidebarMenuButton size="lg">
            <Avatar size="lg">
              <AvatarFallback>{initial('Ada Lovelace')}</AvatarFallback>
            </Avatar>
            Ada Lovelace
          </SidebarMenuButton>
        </SidebarFooter>
      </Sidebar>
    </div>
  )
}

const styles = stylex.create({
  // The sidebar fills the viewport height; the frame keeps the preview to a page-sized slice.
  frame: { width: 248, height: 560, overflow: 'hidden' },
  // Fills the frame instead of the viewport.
  sidebar: { position: 'static', height: '100%' },
  grow: { flexGrow: 1 },
})
