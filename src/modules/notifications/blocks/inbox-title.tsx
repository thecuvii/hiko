import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { ListItemTitle } from '@/components/ui/list-item-title'

// What needs attention, such as a short link or a domain, on one line; a long one ends in an ellipsis
// rather than breaking mid-address in a narrow inbox.
export function InboxTitle(props: Omit<ComponentProps<typeof ListItemTitle>, 'xstyle'>) {
  return <ListItemTitle {...props} xstyle={styles.title} />
}

const styles = stylex.create({
  title: { display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
})
