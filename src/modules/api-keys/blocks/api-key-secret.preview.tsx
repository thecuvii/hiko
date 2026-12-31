import { Button } from '@/components/ui/button'
import { Code } from '@/components/ui/code'
import { CopyButton } from '@/components/ui/copy-button'
import { Dialog } from '@/components/ui/dialog'
import { DialogClose } from '@/components/ui/dialog-close'
import { DialogContent } from '@/components/ui/dialog-content'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { DialogTrigger } from '@/components/ui/dialog-trigger'
import { ApiKeySecret } from './api-key-secret'

const secret = 'hiko_example_3f9a2c7d1e8b4a6f0c5d'

// The secret as the create and roll dialogs show it, once.
export default function ApiKeySecretPreview() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Show a new secret</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Copy your key</DialogTitle>
          <DialogDescription>This key is only shown once. Store it somewhere safe.</DialogDescription>
        </DialogHeader>
        <ApiKeySecret>
          <Code>{secret}</Code>
          <CopyButton value={secret} label="Copy key" />
        </ApiKeySecret>
        <DialogFooter>
          <DialogClose render={<Button variant="primary" />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
