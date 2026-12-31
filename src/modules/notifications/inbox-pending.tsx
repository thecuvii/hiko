import { InboxTrigger } from './blocks/inbox-trigger'

// The bell before the organization's store opens: it holds the inbox's place, and nothing is known to need
// attention yet.
export function InboxPending() {
  return <InboxTrigger aria-label="Needs attention" unread={false} tone="warning" />
}
