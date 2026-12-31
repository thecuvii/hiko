import { useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { AddIcon } from '@/components/icons/add-icon'
import { AndroidIcon } from '@/components/icons/android-icon'
import { CountryIcon } from '@/components/icons/country-icon'
import { ExpiryIcon } from '@/components/icons/expiry-icon'
import { IosIcon } from '@/components/icons/ios-icon'
import { PasswordIcon } from '@/components/icons/password-icon'
import { SocialPreviewIcon } from '@/components/icons/social-preview-icon'
import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'
import { MenuContent } from '@/components/ui/menu-content'
import { MenuGroup } from '@/components/ui/menu-group'
import { MenuGroupLabel } from '@/components/ui/menu-group-label'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import type { RouteRuleNode, RouteRuleOption } from './route-canvas-types'

const addLabels: Record<RouteRuleNode, string> = {
  expiry: 'Add expiry',
  password: 'Add password protection',
  preview: 'Add social preview',
  ios: 'Add iOS destination',
  android: 'Add Android destination',
  geo: 'Add country destination',
}
const ruleIcons: Record<RouteRuleNode, ReactNode> = {
  expiry: <ExpiryIcon />,
  password: <PasswordIcon />,
  preview: <SocialPreviewIcon />,
  ios: <IosIcon />,
  android: <AndroidIcon />,
  geo: <CountryIcon />,
}

export function RouteCanvasAddMenu({
  options,
  onAddRule,
  compact = false,
  disabled = false,
  label,
  render,
  side,
}: {
  options: RouteRuleOption[]
  onAddRule: (node: RouteRuleNode) => void
  compact?: boolean
  disabled?: boolean
  label?: string
  render?: ComponentProps<typeof MenuTrigger>['render']
  side?: ComponentProps<typeof MenuContent>['side']
}) {
  const pendingRule = useRef<RouteRuleNode | null>(null)
  const [adding, setAdding] = useState(false)
  if (!options.length) return null
  const onlyOption = options.length === 1 ? options[0] : undefined
  const actionLabel = label ?? (onlyOption && addLabels[onlyOption.node]) ?? 'Add rule'
  return (
    <span className="nodrag nopan">
      <Menu
        onOpenChange={(open) => {
          if (open) {
            pendingRule.current = null
            setAdding(false)
          }
        }}
        onOpenChangeComplete={(open) => {
          if (open) return
          const rule = pendingRule.current
          pendingRule.current = null
          if (rule) onAddRule(rule)
        }}
      >
        <MenuTrigger
          render={render ?? <Button size={compact ? 'icon-sm' : 'sm'} />}
          disabled={disabled}
          aria-label={actionLabel}
        >
          <AddIcon />
          {!compact && actionLabel}
        </MenuTrigger>
        <MenuContent side={side} align="start" finalFocus={adding ? false : undefined}>
          {(['Access', 'Routing'] as const).map((group) => {
            const items = options.filter((option) => option.group === group)
            return items.length ? (
              <MenuGroup key={group}>
                <MenuGroupLabel>{group}</MenuGroupLabel>
                {items.map((option) => (
                  <MenuItem
                    key={option.node}
                    icon={ruleIcons[option.node]}
                    onClick={() => {
                      setAdding(true)
                      pendingRule.current = option.node
                    }}
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </MenuGroup>
            ) : null
          })}
        </MenuContent>
      </Menu>
    </span>
  )
}
