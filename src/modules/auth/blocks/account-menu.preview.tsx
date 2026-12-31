import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { AccountIcon } from '@/components/icons/account-icon'
import { DarkThemeIcon } from '@/components/icons/dark-theme-icon'
import { LightThemeIcon } from '@/components/icons/light-theme-icon'
import { SelectorIcon } from '@/components/icons/selector-icon'
import { SignOutIcon } from '@/components/icons/sign-out-icon'
import { SystemThemeIcon } from '@/components/icons/system-theme-icon'
import { Avatar } from '@/components/ui/avatar'
import { AvatarFallback } from '@/components/ui/avatar-fallback'
import { initial } from '@/components/ui/initial'
import { Menu } from '@/components/ui/menu'
import { MenuGroup } from '@/components/ui/menu-group'
import { MenuGroupLabel } from '@/components/ui/menu-group-label'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuRadioGroup } from '@/components/ui/menu-radio-group'
import { MenuRadioItem } from '@/components/ui/menu-radio-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { Sidebar } from '@/components/ui/sidebar'
import { SidebarFooter } from '@/components/ui/sidebar-footer'
import { SidebarSeparator } from '@/components/ui/sidebar-separator'
import { AccountMenuContent } from './account-menu-content'
import { AccountMenuIdentity } from './account-menu-identity'
import { AccountMenuIndicator } from './account-menu-indicator'
import { AccountMenuName } from './account-menu-name'
import { AccountMenuRole } from './account-menu-role'
import { AccountMenuTrigger } from './account-menu-trigger'

// The account menu at the foot of a sidebar-sized column, assembled as the workspace uses it.
export default function AccountMenuPreview() {
  const [theme, setTheme] = useState('system')
  return (
    <div {...stylex.props(styles.frame)}>
      <Sidebar xstyle={styles.sidebar}>
        <SidebarFooter>
          <SidebarSeparator />
          <Menu>
            <MenuTrigger aria-label="Account" render={<AccountMenuTrigger />}>
              <Avatar size="lg">
                <AvatarFallback>{initial('Ada Lovelace')}</AvatarFallback>
              </Avatar>
              <AccountMenuIdentity>
                <AccountMenuName>Ada Lovelace</AccountMenuName>
                <AccountMenuRole>Owner</AccountMenuRole>
              </AccountMenuIdentity>
              <AccountMenuIndicator>
                <SelectorIcon />
              </AccountMenuIndicator>
            </MenuTrigger>
            <AccountMenuContent>
              <MenuItem icon={<AccountIcon />}>Account settings</MenuItem>
              <MenuSeparator />
              <MenuGroup>
                <MenuGroupLabel>Theme</MenuGroupLabel>
                <MenuRadioGroup value={theme} onValueChange={setTheme}>
                  <MenuRadioItem value="system" icon={<SystemThemeIcon />}>
                    System
                  </MenuRadioItem>
                  <MenuRadioItem value="light" icon={<LightThemeIcon />}>
                    Light
                  </MenuRadioItem>
                  <MenuRadioItem value="dark" icon={<DarkThemeIcon />}>
                    Dark
                  </MenuRadioItem>
                </MenuRadioGroup>
              </MenuGroup>
              <MenuSeparator />
              <MenuItem icon={<SignOutIcon />} variant="danger">
                Sign out
              </MenuItem>
            </AccountMenuContent>
          </Menu>
        </SidebarFooter>
      </Sidebar>
    </div>
  )
}

const styles = stylex.create({
  // The workspace sidebar column, cut to the height the open menu needs.
  frame: { width: 248, height: 360 },
  sidebar: { height: '100%' },
})
