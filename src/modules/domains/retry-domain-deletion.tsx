import { useState } from 'react'
import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { DeleteDomainDialog } from './delete-domain-dialog'

export function RetryDomainDeletion({
  id,
  size,
}: {
  id: string
  size?: ComponentProps<typeof Button>['size']
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button size={size} onClick={() => setOpen(true)}>
        Retry deletion
      </Button>
      {open && <DeleteDomainDialog id={id} onClose={() => setOpen(false)} />}
    </>
  )
}
