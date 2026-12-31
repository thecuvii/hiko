import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { AddIcon } from '@/components/icons/add-icon'
import { Avatar } from '@/components/ui/avatar'
import { AvatarFallback } from '@/components/ui/avatar-fallback'
import { initial } from '@/components/ui/initial'
import { Menu } from '@/components/ui/menu'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuRadioGroup } from '@/components/ui/menu-radio-group'
import { MenuRadioItem } from '@/components/ui/menu-radio-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { Sidebar } from '@/components/ui/sidebar'
import { SidebarHeader } from '@/components/ui/sidebar-header'
import { SidebarMenuButton } from '@/components/ui/sidebar-menu-button'
import { SidebarSeparator } from '@/components/ui/sidebar-separator'
import { OrganizationSwitcherContent } from './organization-switcher-content'
import { OrganizationSwitcherIndicator } from './organization-switcher-indicator'
import { OrganizationSwitcherLabel } from './organization-switcher-label'

const organizations = [
  { id: 'org-example', name: 'Example Inc' },
  { id: 'org-labs', name: 'Example Labs' },
  { id: 'org-side', name: 'A side project with a rather long name' },
]

// The top of the app sidebar, where the switcher lives.
export default function OrganizationSwitcherPreview() {
  const [current, setCurrent] = useState(organizations[0])
  return (
    <Sidebar xstyle={styles.sidebar}>
      <SidebarHeader>
        <Menu>
          <MenuTrigger aria-label="Organization" render={<SidebarMenuButton size="lg" />}>
            <Avatar shape="square">
              <AvatarFallback>{initial(current.name)}</AvatarFallback>
            </Avatar>
            <OrganizationSwitcherLabel>{current.name}</OrganizationSwitcherLabel>
            <OrganizationSwitcherIndicator />
          </MenuTrigger>
          <OrganizationSwitcherContent align="start">
            <MenuRadioGroup
              value={current.id}
              onValueChange={(next) => {
                const organization = organizations.find((item) => item.id === next)
                if (organization) setCurrent(organization)
              }}
            >
              {organizations.map((organization) => (
                <MenuRadioItem
                  key={organization.id}
                  value={organization.id}
                  closeOnClick
                  icon={
                    <Avatar shape="square" size="sm">
                      <AvatarFallback>{initial(organization.name)}</AvatarFallback>
                    </Avatar>
                  }
                >
                  <OrganizationSwitcherLabel>{organization.name}</OrganizationSwitcherLabel>
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
            <MenuSeparator />
            <MenuItem icon={<AddIcon />}>New organization</MenuItem>
          </OrganizationSwitcherContent>
        </Menu>
      </SidebarHeader>
      <SidebarSeparator />
    </Sidebar>
  )
}

const styles = stylex.create({
  sidebar: { position: 'static', width: 248, height: 'auto' },
})
