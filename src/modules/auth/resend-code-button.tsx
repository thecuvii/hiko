import { addMinutes, differenceInSeconds } from 'date-fns'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { useNow } from '@/components/ui/use-now'
import { CodeStepResendError } from '@/modules/auth/blocks/code-step-resend-error'
import { CodeStepResendLabel } from '@/modules/auth/blocks/code-step-resend-label'
import { session } from './session'

// Codes can be sent once a minute. Sits in CodeStepFooter, which gives a failed resend its own row.
export function ResendCodeButton({
  email,
  sentAt,
  onSent,
}: {
  email: string
  sentAt: number
  onSent: (at: number) => void
}) {
  const now = useNow(1000)
  const send = session.useSendCode()
  const wait = Math.max(0, differenceInSeconds(addMinutes(sentAt, 1), now, { roundingMethod: 'ceil' }))
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        disabled={wait > 0 || send.isPending}
        onClick={() => send.mutate(email, { onSuccess: onSent })}
      >
        <CodeStepResendLabel seconds={wait} />
      </Button>
      {send.error && <CodeStepResendError>{errorMessage(send.error)}</CodeStepResendError>}
    </>
  )
}
