import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Card } from '@/components/ui/card'
import { focusRing } from '@/styles/focus-ring'

// The latest visits to a link in a box of fixed height: responsive records, a skeleton while they
// load, or a note when there are none. More or fewer visits scroll inside; the page never grows.
export function LinkEvents(props: Omit<ComponentProps<typeof Card>, 'xstyle'>) {
  return (
    <Card
      role="region"
      aria-label="Latest visits"
      tabIndex={0}
      {...props}
      xstyle={[styles.events, focusRing.inside]}
    />
  )
}

const styles = stylex.create({
  events: {
    display: 'block',
    containerType: 'inline-size',
    containerName: 'link-events',
    height: 360,
    minHeight: 0,
    padding: 0,
    gap: 0,
    overflowY: 'auto',
    overflowX: 'hidden',
    overscrollBehaviorY: 'contain',
    scrollbarGutter: 'stable',
  },
})
