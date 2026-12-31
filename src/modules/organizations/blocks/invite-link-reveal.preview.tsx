import * as stylex from '@stylexjs/stylex'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Code } from '@/components/ui/code'
import { CopyButton } from '@/components/ui/copy-button'
import { InviteLinkReveal } from './invite-link-reveal'

const link = 'https://app.example.com/invite#token=example-token'

// Inside the invite dialog, at its content width.
export default function InviteLinkRevealPreview() {
  return (
    <div {...stylex.props(styles.dialog)}>
      <Alert tone="neutral">
        <AlertDescription>
          <InviteLinkReveal>
            <Code>{link}</Code>
            <CopyButton value={link} label="Copy invite link" />
          </InviteLinkReveal>
          Copy this link now. It is only shown once.
        </AlertDescription>
      </Alert>
    </div>
  )
}

const styles = stylex.create({
  dialog: { width: 412 },
})
