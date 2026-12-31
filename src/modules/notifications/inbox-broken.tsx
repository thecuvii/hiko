import { Link } from '@tanstack/react-router'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { RelativeTime } from '@/components/ui/relative-time'
import { links } from '@/modules/links/links'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { destinationSentence } from '@/modules/links/destination-sentence'
import { hasRuleDestinations } from '@/modules/links/has-rule-destinations'
import type { LinkRecord } from '@/modules/links/link.schema'
import { InboxItem } from './blocks/inbox-item'
import { InboxTitle } from './blocks/inbox-title'

// The editor a failing destination opens in: its own node for the default and device destinations, the whole
// route for a country rule.
const failingNode = (
  link: Pick<LinkRecord, 'ios' | 'android' | 'geo' | 'destinationFailure'>,
): { node?: 'default' | 'ios' | 'android' } => {
  if (!hasRuleDestinations(link)) return { node: 'default' }
  const failure = link.destinationFailure
  return failure === 'default' || failure === 'ios' || failure === 'android' ? { node: failure } : {}
}

// What a failed check found, as the tag says it.
const statusTags = { missing: '404', failing: '5xx', unreachable: 'Down' } as const

// A link where a destination failed its last background check: which one, what the check found and when it
// last checked. Only the latest check is stored, so the time is that check's rather than when the failure
// began. It opens the failing destination ready to edit.
export function InboxBroken({ id }: { id: string }) {
  const organizationId = useOrganizationId()
  const link = links.useOne(id)
  const address = links.useAddress(id)
  const status = link?.destinationStatus
  if (!link || !address || !status || status === 'ok') return null
  return (
    <InboxItem
      tag={statusTags[status]}
      tone="error"
      render={
        <Link
          to="/org/$orgId/links/$linkId"
          params={{ orgId: organizationId, linkId: id }}
          search={failingNode(link)}
        />
      }
    >
      <InboxTitle>{address.label}</InboxTitle>
      <ListItemDescription>
        {destinationSentence(link, status)}
        {link.destinationCheckedAt !== null && (
          <>
            , checked <RelativeTime value={link.destinationCheckedAt} />
          </>
        )}
      </ListItemDescription>
    </InboxItem>
  )
}
