import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { AccountIcon } from '@/components/icons/account-icon'
import { SelectorIcon } from '@/components/icons/selector-icon'
import { SignOutIcon } from '@/components/icons/sign-out-icon'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Avatar } from '@/components/ui/avatar'
import { AvatarFallback } from '@/components/ui/avatar-fallback'
import { errorMessage } from '@/components/ui/error-message'
import { initial } from '@/components/ui/initial'
import { Menu } from '@/components/ui/menu'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { isRole } from '@/modules/organizations/is-role'
import { organizations } from '@/modules/organizations/organizations'
import { roleLabels } from '@/modules/organizations/role-labels'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { AccountMenuContent } from './blocks/account-menu-content'
import { AccountMenuIdentity } from './blocks/account-menu-identity'
import { AccountMenuIndicator } from './blocks/account-menu-indicator'
import { AccountMenuName } from './blocks/account-menu-name'
import { AccountMenuRole } from './blocks/account-menu-role'
import { AccountMenuRow } from './blocks/account-menu-row'
import { AccountMenuTrigger } from './blocks/account-menu-trigger'
import { session } from './session'
import { ThemeMenuGroup } from './theme-menu-group'

// The signed-in person at the foot of the sidebar, opening account settings, the theme choice and sign out.
// Children sit beside the row, such as the inbox.
export function AccountMenu({ children }: { children?: ReactNode }) {
  const user = session.useUser()
  const organizationId = useOrganizationId()
  const role = organizations.useCurrent().role
  const signOut = session.useSignOut()
  const name = user?.name || user?.email || ''
  return (
    <>
      {signOut.error && (
        <Alert>
          <AlertDescription>{errorMessage(signOut.error)}</AlertDescription>
        </Alert>
      )}
      <AccountMenuRow>
        <Menu>
          <MenuTrigger aria-label="Account" render={<AccountMenuTrigger />}>
            <Avatar size="lg">
              <AvatarFallback>{initial(name)}</AvatarFallback>
            </Avatar>
            <AccountMenuIdentity>
              <AccountMenuName>{name}</AccountMenuName>
              <AccountMenuRole>{isRole(role) ? roleLabels[role] : role}</AccountMenuRole>
            </AccountMenuIdentity>
            <AccountMenuIndicator>
              <SelectorIcon />
            </AccountMenuIndicator>
          </MenuTrigger>
          <AccountMenuContent>
            <MenuItem
              icon={<AccountIcon />}
              render={<Link to="/org/$orgId/settings/account" params={{ orgId: organizationId }} />}
            >
              Account settings
            </MenuItem>
            <MenuSeparator />
            <ThemeMenuGroup />
            <MenuSeparator />
            <MenuItem
              icon={<SignOutIcon />}
              variant="danger"
              disabled={signOut.isPending}
              onClick={() => signOut.mutate()}
            >
              Sign out
            </MenuItem>
          </AccountMenuContent>
        </Menu>
        {children}
      </AccountMenuRow>
    </>
  )
}
