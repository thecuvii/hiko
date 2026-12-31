import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { space } from '@/styles/tokens.stylex'
import { analyticsListLayout } from './analytics-list-layout'

// A selected comparison keeps a header and five rows while its result loads. Additional rows scroll.
export function AnalyticsCompareBody({ selected, ...props }: ComponentProps<'div'> & { selected: boolean }) {
  return (
    <div
      {...props}
      role={selected ? 'region' : undefined}
      aria-label={selected ? 'Selected range comparison' : undefined}
      tabIndex={selected ? 0 : undefined}
      {...stylex.props(
        styles.body(selected ? analyticsListLayout.compareHeight : 'auto'),
        selected && focusRing.inside,
      )}
    />
  )
}

const styles = stylex.create({
  body: (height: number | 'auto') => ({
    height,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: space.lg,
    overflow: 'auto',
    overscrollBehavior: 'contain',
    scrollbarGutter: 'stable',
  }),
})
