import { useState } from 'react'
import { AddIcon } from '@/components/icons/add-icon'
import { Button } from '@/components/ui/button'
import { CreateUtmTemplateDialog } from './create-utm-template-dialog'

export function CreateUtmTemplateButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        <AddIcon />
        Create template
      </Button>
      {open && <CreateUtmTemplateDialog onClose={() => setOpen(false)} />}
    </>
  )
}
