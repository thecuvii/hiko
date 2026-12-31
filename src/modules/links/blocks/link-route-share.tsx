import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'
import { routeMetrics } from './route-metrics.stylex'

// A branch's share of clicks, such as 38%, beside its node, so the band never carries it alone.
export function LinkRouteShare(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.share)} />
}

const styles = stylex.create({
  share: {
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    height: routeMetrics.node,
    paddingInlineStart: 8,
    fontSize: text.md,
    fontVariantNumeric: 'tabular-nums',
    color: content.secondary,
  },
})
