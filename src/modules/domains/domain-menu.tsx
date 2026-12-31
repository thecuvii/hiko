import { useState } from 'react'
import { DefaultIcon } from '@/components/icons/default-icon'
import { DeleteIcon } from '@/components/icons/delete-icon'
import { MoreIcon } from '@/components/icons/more-icon'
import { PauseIcon } from '@/components/icons/pause-icon'
import { ResumeIcon } from '@/components/icons/resume-icon'
import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'
import { MenuContent } from '@/components/ui/menu-content'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { DomainMenuHint } from './blocks/domain-menu-hint'
import { DeleteDomainDialog } from './delete-domain-dialog'
import { domainPauseImpact } from './domain-pause-impact'
import { domains } from './domains'

// Sits in the page header next to Check now, so its trigger keeps the default button look.
// Only a serving domain that is not already the default can become it; example domains can only be deleted.
// Pause shows what it stops before it is chosen, then acts at once with Undo.
export function DomainMenu({ id }: { id: string }) {
  const domain = domains.useOne(id)
  const change = domains.useChange(id)
  const pause = domains.usePause(id)
  const traffic = domains.useTraffic(id)
  const [deleting, setDeleting] = useState(false)
  if (!domain) return null
  return (
    <>
      <Menu>
        <MenuTrigger render={<Button size="icon" aria-label={`More actions for ${domain.address}`} />}>
          <MoreIcon />
        </MenuTrigger>
        <MenuContent align="end">
          {domain.serving && !domain.isDefault && (
            <MenuItem icon={<DefaultIcon />} onClick={() => change.mutate('default')}>
              Make default
            </MenuItem>
          )}
          {domain.state !== 'example' && (
            <>
              {domain.enabled ? (
                <MenuItem
                  icon={<PauseIcon />}
                  onClick={() =>
                    pause.mutate({
                      address: domain.address,
                      impact: domainPauseImpact(domain, traffic),
                      wasDefault: domain.isDefault,
                    })
                  }
                >
                  Pause
                  <DomainMenuHint>{domainPauseImpact(domain, traffic)}</DomainMenuHint>
                </MenuItem>
              ) : (
                <MenuItem icon={<ResumeIcon />} onClick={() => change.mutate('enable')}>
                  Resume
                </MenuItem>
              )}
              <MenuSeparator />
            </>
          )}
          <MenuItem icon={<DeleteIcon />} variant="danger" onClick={() => setDeleting(true)}>
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
      {deleting && <DeleteDomainDialog id={id} onClose={() => setDeleting(false)} />}
    </>
  )
}
