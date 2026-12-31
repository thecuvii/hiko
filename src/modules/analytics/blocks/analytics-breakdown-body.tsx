import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { analyticsListLayout } from './analytics-list-layout'

// One dimension keeps the room of five rows in every state, with further values available by scrolling.
export function AnalyticsBreakdownBody(props: ComponentProps<'div'>) {
  return (
    <div {...props} {...stylex.props(styles.body(analyticsListLayout.breakdownHeight), focusRing.inside)} />
  )
}

const styles = stylex.create({
  body: (height: number) => ({
    height,
    minWidth: 0,
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
    scrollbarGutter: 'stable',
  }),
})
