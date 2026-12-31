import { Link } from '@tanstack/react-router'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { RelativeTime } from '@/components/ui/relative-time'
import { useNow } from '@/components/ui/use-now'
import { links } from '@/modules/links/links'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { InboxItem } from './blocks/inbox-item'
import { InboxTitle } from './blocks/inbox-title'

// Time left until the expiry, rounded as the description rounds it: hours within a day, days beyond.
const timeLeft = (expiresAt: number, now: number) => {
  const hours = Math.max(0, Math.round((expiresAt - now) / 3_600_000))
  return hours < 24 ? `${hours}h` : `${Math.round(hours / 24)}d`
}

// A link that stops redirecting soon, tagged with the time it has left; its page can extend or clear the expiry.
export function InboxExpiring({ id }: { id: string }) {
  const organizationId = useOrganizationId()
  const link = links.useOne(id)
  const address = links.useAddress(id)
  const now = useNow(60_000)
  if (!link?.expiresAt || !address) return null
  return (
    <InboxItem
      tag={timeLeft(link.expiresAt, now)}
      tone="warning"
      render={<Link to="/org/$orgId/links/$linkId" params={{ orgId: organizationId, linkId: id }} />}
    >
      <InboxTitle>{address.label}</InboxTitle>
      <ListItemDescription>
        Stops redirecting <RelativeTime value={link.expiresAt} />
      </ListItemDescription>
    </InboxItem>
  )
}
