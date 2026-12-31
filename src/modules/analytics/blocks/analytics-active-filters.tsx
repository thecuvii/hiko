import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The drill-down filters in effect, one removable button each; name it with aria-label.
export function AnalyticsActiveFilters(props: ComponentProps<'div'>) {
  return <div role="group" {...props} {...stylex.props(styles.filters)} />
}

const styles = stylex.create({
  filters: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space.xs },
})
