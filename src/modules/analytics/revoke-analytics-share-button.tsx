import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Text } from '@/components/ui/text'
import { errorMessage } from '@/components/ui/error-message'
import { analyticsShares } from './analytics-shares'

export function RevokeAnalyticsShareButton({ id }: { id: string }) {
  const revoke = analyticsShares.useRevoke()
  const [confirm, setConfirm] = useState(false)
  return (
    <>
      <Button
        variant={confirm ? 'danger' : 'secondary'}
        disabled={revoke.isPending || revoke.isSuccess}
        onClick={() => (confirm ? revoke.mutate(id) : setConfirm(true))}
      >
        {revoke.isPending ? 'Revoking…' : confirm ? 'Confirm revoke' : 'Revoke'}
      </Button>
      {confirm && (
        <>
          <Button variant="ghost" onClick={() => setConfirm(false)}>
            Cancel
          </Button>
          <Text size="sm">This link will stop granting access immediately.</Text>
        </>
      )}
      {revoke.error && (
        <Alert>
          <AlertDescription>{errorMessage(revoke.error)}</AlertDescription>
        </Alert>
      )}
    </>
  )
}
