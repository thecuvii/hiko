import { Button } from '@/components/ui/button'
import { Code } from '@/components/ui/code'
import { CopyButton } from '@/components/ui/copy-button'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { ApiKeySecret } from './blocks/api-key-secret'

// A new secret with its copy button, then the dialog footer that closes it; shown only once.
export function ApiKeySecretReveal({ token, onDone }: { token: string; onDone: () => void }) {
  return (
    <>
      <ApiKeySecret>
        <Code>{token}</Code>
        <CopyButton value={token} label="Copy key" />
      </ApiKeySecret>
      <DialogFooter>
        <Button variant="primary" onClick={onDone}>
          Done
        </Button>
      </DialogFooter>
    </>
  )
}
