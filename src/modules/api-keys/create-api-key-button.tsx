import { useState } from 'react'
import { AddIcon } from '@/components/icons/add-icon'
import { Button } from '@/components/ui/button'
import { CreateApiKeyDialog } from './create-api-key-dialog'

export function CreateApiKeyButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        <AddIcon />
        Create key
      </Button>
      <CreateApiKeyDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
