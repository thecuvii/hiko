import { useState } from 'react'
import { AddIcon } from '@/components/icons/add-icon'
import { Button } from '@/components/ui/button'
import { organizations } from '@/modules/organizations/organizations'
import { ConnectDomainDialog } from './connect-domain-dialog'
import { domains } from './domains'

export function ConnectDomainButton() {
  const canEdit = organizations.useCan('domains:write')
  const methods = domains.useMethods()
  const [open, setOpen] = useState(false)
  if (!canEdit || methods.length === 0) return null
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        <AddIcon />
        Connect domain
      </Button>
      {/* Mounted only while open, so every connection starts from an empty form. */}
      {open && <ConnectDomainDialog onClose={() => setOpen(false)} />}
    </>
  )
}
