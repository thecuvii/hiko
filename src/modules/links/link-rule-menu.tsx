import { useRef } from 'react'
import type { ReactNode } from 'react'
import { AddIcon } from '@/components/icons/add-icon'
import { AndroidIcon } from '@/components/icons/android-icon'
import { CountryIcon } from '@/components/icons/country-icon'
import { ExpiryIcon } from '@/components/icons/expiry-icon'
import { IosIcon } from '@/components/icons/ios-icon'
import { PasswordIcon } from '@/components/icons/password-icon'
import { SocialPreviewIcon } from '@/components/icons/social-preview-icon'
import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'
import { MenuGroup } from '@/components/ui/menu-group'
import { MenuGroupLabel } from '@/components/ui/menu-group-label'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { LinkMenuContent } from './blocks/link-menu-content'
import { countryCodes } from './country-codes'
import type { LinkDraft } from './link-draft'
import type { LinkNode } from './link-node'
import { routeRules } from './route-rules'

const access = [
  { node: 'preview', label: 'Bot preview', icon: <SocialPreviewIcon /> },
  { node: 'password', label: 'Password', icon: <PasswordIcon /> },
  { node: 'expiry', label: 'Expiry', icon: <ExpiryIcon /> },
] as const
const devices = [
  { node: 'ios', label: 'iOS', icon: <IosIcon /> },
  { node: 'android', label: 'Android', icon: <AndroidIcon /> },
] as const

// Adds a rule to the route, grouped by what it does: gates that decide who gets through, and rules that
// send some visitors elsewhere. Rules already on the route are left out; a country rule can be added again
// for another country. The draft owner adds the chosen rule and opens its canvas inspector.
export function LinkRuleMenu({
  draft,
  added,
  onAddRule,
  disabled = false,
}: {
  draft: LinkDraft
  added: readonly LinkNode[]
  onAddRule: (node: LinkNode) => void
  disabled?: boolean
}) {
  const chosen = useRef(false)
  const present = routeRules(draft, added)
  const taken = new Set(draft.geo.map((rule) => rule.country))
  const canAddCountry = draft.geo.length < 50 && countryCodes.some((code) => !taken.has(code))
  const gates = access.filter(({ node }) => !present.includes(node))
  const elsewhere = devices.filter(({ node }) => !present.includes(node))
  const choose = (node: LinkNode) => {
    chosen.current = true
    onAddRule(node)
  }
  const item = ({ node, label, icon }: { node: LinkNode; label: string; icon: ReactNode }) => (
    <MenuItem key={node} icon={icon} onClick={() => choose(node)}>
      {label}
    </MenuItem>
  )
  if (!gates.length && !elsewhere.length && !canAddCountry) return null
  if (disabled)
    return (
      <Button disabled>
        <AddIcon />
        Add rule
      </Button>
    )
  return (
    <Menu>
      <MenuTrigger render={<Button />}>
        <AddIcon />
        Add rule
      </MenuTrigger>
      <LinkMenuContent
        align="end"
        finalFocus={() => {
          const returning = !chosen.current
          chosen.current = false
          return returning
        }}
      >
        {gates.length > 0 && (
          <MenuGroup>
            <MenuGroupLabel>Access</MenuGroupLabel>
            {gates.map(item)}
          </MenuGroup>
        )}
        {gates.length > 0 && (elsewhere.length > 0 || canAddCountry) && <MenuSeparator />}
        {(elsewhere.length > 0 || canAddCountry) && (
          <MenuGroup>
            <MenuGroupLabel>Send elsewhere</MenuGroupLabel>
            {elsewhere.map(item)}
            {canAddCountry && (
              <MenuItem icon={<CountryIcon />} onClick={() => choose('geo')}>
                Country
              </MenuItem>
            )}
          </MenuGroup>
        )}
      </LinkMenuContent>
    </Menu>
  )
}
