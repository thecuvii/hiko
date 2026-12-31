import { useState } from 'react'
import { InboxIcon } from '@/components/icons/inbox-icon'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { EmptyStateIcon } from '@/components/ui/empty-state-icon'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'
import { errorMessage } from '@/components/ui/error-message'
import { formatNumber } from '@/components/ui/format-number'
import { pluralize } from '@/components/ui/pluralize'
import { Popover } from '@/components/ui/popover'
import { PopoverDescription } from '@/components/ui/popover-description'
import { PopoverTitle } from '@/components/ui/popover-title'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { domains } from '@/modules/domains/domains'
import { InboxContent } from './blocks/inbox-content'
import { InboxHeader } from './blocks/inbox-header'
import { InboxList } from './blocks/inbox-list'
import { InboxSkeleton } from './blocks/inbox-skeleton'
import { InboxTrigger } from './blocks/inbox-trigger'
import { InboxBroken } from './inbox-broken'
import { InboxDomain } from './inbox-domain'
import { InboxExpiring } from './inbox-expiring'
import { useAttention } from './use-attention'

// What could break or already has, worst first, behind a bell beside the account row: failing domains, links
// whose destination failed its last check, then links expiring within 7 days, soonest first. Each kind renders
// its own item, so new kinds slot in as another group; a link can show in more than one. Following an item
// closes the inbox.
export function Inbox() {
  const [open, setOpen] = useState(false)
  const domainList = domains.useAll()
  const attention = useAttention()
  const failing = domainList.items.filter((domain) => domain.state === 'attention')
  const count = failing.length + attention.brokenTotal + attention.expiringTotal
  const isPending = domainList.isPending || attention.isPending
  const error = domainList.error ?? attention.error
  const hasItems = !isPending && !error && count > 0
  const summary = [
    failing.length > 0 && `${pluralize(failing.length, 'domain')} failing`,
    attention.brokenTotal > 0 && `${formatNumber(attention.brokenTotal)} broken`,
    attention.expiringTotal > 0 && `${formatNumber(attention.expiringTotal)} expiring within 7 days`,
  ]
    .filter(Boolean)
    .join(', ')
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={count > 0 ? `Needs attention: ${summary}` : 'Needs attention'}
        render={
          <InboxTrigger
            unread={hasItems}
            tone={failing.length + attention.brokenTotal > 0 ? 'error' : 'warning'}
          />
        }
      />
      <InboxContent>
        <InboxHeader>
          <PopoverTitle>Needs attention</PopoverTitle>
          {hasItems && <PopoverDescription>{summary}</PopoverDescription>}
        </InboxHeader>
        {isPending ? (
          <InboxSkeleton />
        ) : error ? (
          <EmptyState role="alert">
            <EmptyStateTitle>Could not load what needs attention</EmptyStateTitle>
            <EmptyStateDescription>{errorMessage(error)}</EmptyStateDescription>
          </EmptyState>
        ) : count === 0 ? (
          <EmptyState>
            <EmptyStateIcon>
              <InboxIcon />
            </EmptyStateIcon>
            <EmptyStateTitle>Nothing needs attention</EmptyStateTitle>
            <EmptyStateDescription>
              Failed domain checks, broken destinations and links that expire within 7 days show up here.
            </EmptyStateDescription>
          </EmptyState>
        ) : (
          <InboxList
            aria-label="Needs attention"
            onClick={(event) => {
              if (event.target instanceof Element && event.target.closest('a')) setOpen(false)
            }}
          >
            {failing.map((domain) => (
              <InboxDomain key={domain.id} id={domain.id} />
            ))}
            {attention.broken.map((id) => (
              <InboxBroken key={`broken:${id}`} id={id} />
            ))}
            {attention.expiring.map((id) => (
              <InboxExpiring key={`expiring:${id}`} id={id} />
            ))}
          </InboxList>
        )}
      </InboxContent>
    </Popover>
  )
}
