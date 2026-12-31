import { Link } from '@tanstack/react-router'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { Heading } from '@/components/ui/heading'

// Why an invitation cannot be answered, with a way into the app.
export function InviteUnavailable({ message }: { message: string }) {
  return (
    <>
      <Heading level={1}>Invitation unavailable</Heading>
      <Alert>
        <AlertDescription>{message}</AlertDescription>
      </Alert>
      <Button variant="link" nativeButton={false} render={<Link to="/" />}>
        Go to Hiko
      </Button>
    </>
  )
}
