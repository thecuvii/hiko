import { useRouter } from '@tanstack/react-router'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { RouteMessage } from './route-message'

export function RouteError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const router = useRouter()
  return (
    <RouteMessage>
      <Alert>
        <AlertDescription>{errorMessage(error)}</AlertDescription>
      </Alert>
      <Button onClick={() => (onRetry ? onRetry() : void router.invalidate())}>Try again</Button>
    </RouteMessage>
  )
}
