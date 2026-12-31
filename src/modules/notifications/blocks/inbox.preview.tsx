import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { InboxIcon } from '@/components/icons/inbox-icon'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { EmptyStateIcon } from '@/components/ui/empty-state-icon'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { Popover } from '@/components/ui/popover'
import { PopoverDescription } from '@/components/ui/popover-description'
import { PopoverTitle } from '@/components/ui/popover-title'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { InboxContent } from './inbox-content'
import { InboxHeader } from './inbox-header'
import { InboxItem } from './inbox-item'
import { InboxList } from './inbox-list'
import { InboxSkeleton } from './inbox-skeleton'
import { InboxTitle } from './inbox-title'
import { InboxTrigger } from './inbox-trigger'

const states = [
  { value: 'full', label: 'Many items' },
  { value: 'sparse', label: 'One expiring' },
  { value: 'empty', label: 'Empty' },
  { value: 'error', label: 'Error' },
  { value: 'loading', label: 'Loading' },
] as const

const expiring = [
  { label: 'go.example.com/fall-sale', when: 'in 2 days', tag: '2d' },
  { label: 'go.example.com/webinar', when: 'in 5 days', tag: '5d' },
  { label: 'example.org/go/beta', when: 'in 6 days', tag: '6d' },
  { label: 'go.example.com/holiday-gift-guide-early-access', when: 'in 6 days', tag: '6d' },
  { label: 'go.example.com/survey', when: 'in 7 days', tag: '7d' },
]

// The bell and its open inbox across every data state; the count's tone follows the worst item.
export default function InboxPreview() {
  const [state, setState] = useState<(typeof states)[number]['value']>('full')
  const count = state === 'full' ? 7 : state === 'sparse' ? 1 : 0
  return (
    <>
      <SegmentedControl
        aria-label="Inbox preview state"
        options={states}
        value={state}
        onValueChange={setState}
        xstyle={styles.picker}
      />
      <Popover defaultOpen modal={false}>
        <PopoverTrigger
          aria-label="Needs attention"
          render={<InboxTrigger unread={count > 0} tone={state === 'full' ? 'error' : 'warning'} />}
        />
        <InboxContent>
          <InboxHeader>
            <PopoverTitle>Needs attention</PopoverTitle>
            {count > 0 && (
              <PopoverDescription>
                {state === 'full'
                  ? '1 domain failing, 1 broken, 5 expiring within 7 days'
                  : '1 expiring within 7 days'}
              </PopoverDescription>
            )}
          </InboxHeader>
          {state === 'loading' ? (
            <InboxSkeleton />
          ) : state === 'empty' ? (
            <EmptyState>
              <EmptyStateIcon>
                <InboxIcon />
              </EmptyStateIcon>
              <EmptyStateTitle>Nothing needs attention</EmptyStateTitle>
              <EmptyStateDescription>
                Failed domain checks, broken destinations and links that expire within 7 days show up here.
              </EmptyStateDescription>
            </EmptyState>
          ) : state === 'error' ? (
            <EmptyState role="alert">
              <EmptyStateTitle>Could not load what needs attention</EmptyStateTitle>
              <EmptyStateDescription>Try again.</EmptyStateDescription>
            </EmptyState>
          ) : (
            <InboxList aria-label="Needs attention">
              {state === 'full' && (
                <>
                  <InboxItem tag="DNS" tone="error" href="#domain">
                    <InboxTitle>links.example.net</InboxTitle>
                    <ListItemDescription>
                      The last HTTPS check did not reach Hiko. Links keep working meanwhile.
                    </ListItemDescription>
                  </InboxItem>
                  <InboxItem tag="404" tone="error" href="#promo">
                    <InboxTitle>go.example.com/promo</InboxTitle>
                    <ListItemDescription>
                      Destination not found (404), checked 12 minutes ago
                    </ListItemDescription>
                  </InboxItem>
                </>
              )}
              {(state === 'full' ? expiring : expiring.slice(0, 1)).map((link) => (
                <InboxItem key={link.label} tag={link.tag} tone="warning" href={`#${link.label}`}>
                  <InboxTitle>{link.label}</InboxTitle>
                  <ListItemDescription>Stops redirecting {link.when}</ListItemDescription>
                </InboxItem>
              ))}
            </InboxList>
          )}
        </InboxContent>
      </Popover>
    </>
  )
}

const styles = stylex.create({
  picker: { flexWrap: 'wrap', maxWidth: '100%' },
})
