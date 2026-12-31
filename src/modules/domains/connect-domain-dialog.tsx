import { useState } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog-content'
import { ConnectDomainChecklist } from './connect-domain-checklist'
import { ConnectDomainForm } from './connect-domain-form'

// Connecting takes an address and a method, then the dialog turns into the new domain's live checklist.
// Mount it only while open.
export function ConnectDomainDialog({ onClose }: { onClose: () => void }) {
  const [connected, setConnected] = useState<string | null>(null)
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent>
        {connected ? (
          <ConnectDomainChecklist id={connected} onDone={onClose} />
        ) : (
          <ConnectDomainForm onConnected={setConnected} />
        )}
      </DialogContent>
    </Dialog>
  )
}
