import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { border } from '@/styles/tokens.stylex'
import { routeMetrics } from './route-metrics.stylex'

// The fork after a node: LinkRouteBranch items joined by one line, led in from the node before it.
export function LinkRouteBranches(props: ComponentProps<'ul'>) {
  return <ul {...props} {...stylex.props(styles.branches)} />
}

const styles = stylex.create({
  branches: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    margin: 0,
    marginInlineStart: routeMetrics.connector,
    padding: 0,
    listStyle: 'none',
    '::before': {
      content: '""',
      position: 'absolute',
      top: `calc(${routeMetrics.middle} - ${routeMetrics.line} / 2)`,
      insetInlineStart: `calc(-1 * ${routeMetrics.connector})`,
      width: routeMetrics.connector,
      height: routeMetrics.line,
      backgroundColor: border.default,
    },
  },
})
