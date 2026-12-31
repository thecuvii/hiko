import { useState } from 'react'
import { DeleteIcon } from '@/components/icons/delete-icon'
import { MoreIcon } from '@/components/icons/more-icon'
import { RollKeyIcon } from '@/components/icons/roll-key-icon'
import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'
import { MenuContent } from '@/components/ui/menu-content'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { apiKeys } from './api-keys'
import { RevokeApiKeyDialog } from './revoke-api-key-dialog'
import { RollApiKeyDialog } from './roll-api-key-dialog'

// Dialogs sit outside the popup so they stay open after the menu closes, and mount only when opened.
export function ApiKeyMenu({ id }: { id: string }) {
  const name = apiKeys.useOne(id)?.name ?? ''
  const [dialog, setDialog] = useState<'roll' | 'revoke' | null>(null)
  const close = () => setDialog(null)
  return (
    <>
      <Menu>
        <MenuTrigger
          render={<Button variant="ghost" size="icon-sm" aria-label={`More actions for ${name}`} />}
        >
          <MoreIcon />
        </MenuTrigger>
        <MenuContent align="end">
          <MenuItem icon={<RollKeyIcon />} onClick={() => setDialog('roll')}>
            Roll secret
          </MenuItem>
          <MenuSeparator />
          <MenuItem icon={<DeleteIcon />} variant="danger" onClick={() => setDialog('revoke')}>
            Revoke
          </MenuItem>
        </MenuContent>
      </Menu>
      {dialog === 'roll' && <RollApiKeyDialog id={id} onClose={close} />}
      {dialog === 'revoke' && <RevokeApiKeyDialog id={id} onClose={close} />}
    </>
  )
}
