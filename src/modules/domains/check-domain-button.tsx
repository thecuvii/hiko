import { RecheckIcon } from '@/components/icons/recheck-icon'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import type { ComponentProps } from 'react'
import { domains } from './domains'

// Also keeps checking on its own while setup is incomplete; `watching` checks every 10 seconds instead.
// Inside a failure notice it takes the notice's small size.
export function CheckDomainButton({
  id,
  watching = false,
  size,
}: {
  id: string
  watching?: boolean
  size?: ComponentProps<typeof Button>['size']
}) {
  const check = domains.useChange(id)
  const verification = domains.useVerification(id, watching)
  const running = check.isPending || verification.isFetching
  return (
    <Button
      size={size}
      disabled={running}
      aria-busy={running || undefined}
      onClick={() => check.mutate('check')}
    >
      {running ? (
        <Spinner>
          <RecheckIcon />
        </Spinner>
      ) : (
        <RecheckIcon />
      )}
      Check now
    </Button>
  )
}
