import { useState } from 'react'
import { AddIcon } from '@/components/icons/add-icon'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Avatar } from '@/components/ui/avatar'
import { AvatarFallback } from '@/components/ui/avatar-fallback'
import { errorMessage } from '@/components/ui/error-message'
import { initial } from '@/components/ui/initial'
import { Menu } from '@/components/ui/menu'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuRadioGroup } from '@/components/ui/menu-radio-group'
import { MenuRadioItem } from '@/components/ui/menu-radio-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { SidebarMenuButton } from '@/components/ui/sidebar-menu-button'
import { OrganizationSwitcherContent } from './blocks/organization-switcher-content'
import { OrganizationSwitcherIndicator } from './blocks/organization-switcher-indicator'
import { OrganizationSwitcherLabel } from './blocks/organization-switcher-label'
import { NewOrganizationDialog } from './new-organization-dialog'
import { organizations } from './organizations'

// The current organization at the top of the sidebar; its menu switches to another or starts a new one.
export function OrganizationSwitcher() {
  const current = organizations.useCurrent()
  const all = organizations.useAll()
  const enter = organizations.useEnter()
  const [creating, setCreating] = useState(false)
  return (
    <>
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
              if (typeof next === 'string' && next !== current.id) enter.mutate(next)
            }}
          >
            {all.map((organization) => (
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
          <MenuItem icon={<AddIcon />} onClick={() => setCreating(true)}>
            New organization
          </MenuItem>
        </OrganizationSwitcherContent>
      </Menu>
      {enter.error && (
        <Alert>
          <AlertDescription>{errorMessage(enter.error)}</AlertDescription>
        </Alert>
      )}
      <NewOrganizationDialog open={creating} onOpenChange={setCreating} />
    </>
  )
}
