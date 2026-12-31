import { Button } from '@/components/ui/button'
import { organizations } from './organizations'

export function AcceptInvitationButton({ id }: { id: string }) {
  const join = organizations.useJoin()
  return (
    <Button
      size="sm"
      variant="primary"
      disabled={join.isPending}
      onClick={() => join.mutate({ invitation: id })}
    >
      Accept
    </Button>
  )
}
