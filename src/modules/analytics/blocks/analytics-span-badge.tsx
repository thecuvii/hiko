import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { analyticsSpanStyles } from './analytics-span-styles'

// The span a card's numbers cover, read-only, where the page rather than the card chooses it.
export function AnalyticsSpanBadge(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(analyticsSpanStyles.badge)} />
}
