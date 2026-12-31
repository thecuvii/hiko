import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// Secondary copy fits its two-line slot; full count and period remain in the accessible text and hover title.
export function AnalyticsStatComparisonText(props: ComponentProps<'span'>) {
  return (
    <span
      {...props}
      title={typeof props.children === 'string' ? props.children : props.title}
      {...stylex.props(styles.text)}
    />
  )
}

const styles = stylex.create({
  text: {
    minWidth: 0,
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 2,
    overflow: 'hidden',
    overflowWrap: 'anywhere',
  },
})
