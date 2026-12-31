import type { ReactNode } from 'react'
import { Sidebar } from '@/components/ui/sidebar'
import { SidebarFooter } from '@/components/ui/sidebar-footer'
import { SidebarHeader } from '@/components/ui/sidebar-header'
import { SidebarSeparator } from '@/components/ui/sidebar-separator'
import { AccountMenu } from '@/modules/auth/account-menu'
import { CommandLauncher } from '@/modules/command/command-launcher'
import { OrganizationSwitcher } from './organization-switcher'
import { WorkspaceNav } from './workspace-nav'

// The inbox sits beside the account row; it reads the organization's store, so a layout without one passes a
// stand-in.
export function WorkspaceSidebar({ inbox }: { inbox: ReactNode }) {
  return (
    <Sidebar>
      <SidebarHeader>
        <OrganizationSwitcher />
        <CommandLauncher />
      </SidebarHeader>
      <SidebarSeparator />
      <WorkspaceNav />
      <SidebarFooter>
        <SidebarSeparator />
        <AccountMenu>{inbox}</AccountMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
