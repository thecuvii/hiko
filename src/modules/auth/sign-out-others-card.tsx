import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { List } from '@/components/ui/list'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { session } from './session'

// Ends the person's other sessions, reporting the outcome above the row.
export function SignOutOthersCard() {
  const signOut = session.useSignOutOthers()
  return (
    <>
      {signOut.error && (
        <Alert>
          <AlertDescription>{errorMessage(signOut.error)}</AlertDescription>
        </Alert>
      )}
      {signOut.isSuccess && (
        <Alert tone="neutral">
          <AlertDescription>Other devices are signed out.</AlertDescription>
        </Alert>
      )}
      <List aria-label="Sessions">
        <ListItem>
          <ListItemContent>
            <ListItemTitle>Sign out other devices</ListItemTitle>
            <ListItemDescription>
              Ends every session except this one, such as a lost laptop or a shared computer.
            </ListItemDescription>
          </ListItemContent>
          <ListItemActions>
            <Button size="sm" disabled={signOut.isPending} onClick={() => signOut.mutate()}>
              Sign out others
            </Button>
          </ListItemActions>
        </ListItem>
      </List>
    </>
  )
}
