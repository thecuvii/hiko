import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Card } from '@/components/ui/card'
import { focusRing } from '@/styles/focus-ring'

// The one grouped surface on the Links page; the table runs edge to edge inside it. Set aria-busy while a new
// filter loads to dim the stale rows.
export function LinksTableCard(props: Omit<ComponentProps<typeof Card>, 'xstyle'>) {
  return (
    <Card role="region" aria-label="Links" tabIndex={0} {...props} xstyle={[styles.card, focusRing.inside]} />
  )
}

const styles = stylex.create({
  card: {
    // The card owns vertical scroll; its nested Table wrapper owns horizontal scroll only.
    display: 'block',
    padding: 0,
    height: 'clamp(280px, 60svh, 560px)',
    minHeight: 0,
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
    scrollbarGutter: 'stable',
    opacity: { default: 1, ':is([aria-busy="true"])': 0.6 },
    transition: 'opacity 120ms',
  },
})
