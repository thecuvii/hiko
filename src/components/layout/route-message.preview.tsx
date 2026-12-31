import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { PageFrame } from './page-frame'
import { RouteMessage } from './route-message'

export default function RouteMessagePreview() {
  return (
    <PageFrame value>
      <RouteMessage>
        <Alert>
          <AlertDescription>This page could not be loaded.</AlertDescription>
        </Alert>
        <Button>Try again</Button>
      </RouteMessage>
    </PageFrame>
  )
}
