import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { analyticsListLayout } from './analytics-list-layout'

// Five touchable rows keep a compact UTM surface; all ten values and wrapped labels remain scrollable.
export function AnalyticsUtmBody(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.body(analyticsListLayout.utmHeight), focusRing.inside)} />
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
