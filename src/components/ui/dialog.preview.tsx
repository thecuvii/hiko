import { Button } from './button'
import { Dialog } from './dialog'
import { DialogClose } from './dialog-close'
import { DialogContent } from './dialog-content'
import { DialogDescription } from './dialog-description'
import { DialogFooter } from './dialog-footer'
import { DialogHeader } from './dialog-header'
import { DialogTitle } from './dialog-title'
import { DialogTrigger } from './dialog-trigger'
import { Field } from './field'
import { FieldLabel } from './field-label'
import { Input } from './input'

export default function DialogPreview() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Open dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New organization</DialogTitle>
          <DialogDescription>
            Organizations keep their own links, domains, members and keys.
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input placeholder="Example Inc" />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button />}>Cancel</DialogClose>
          <DialogClose render={<Button variant="primary" />}>Create organization</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
