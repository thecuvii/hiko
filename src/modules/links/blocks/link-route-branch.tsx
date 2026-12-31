import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { border, content, radius, space } from '@/styles/tokens.stylex'
import { routeMetrics } from './route-metrics.stylex'

const line = `linear-gradient(${border.default}, ${border.default})`

// One way out of a fork: a LinkRouteStep, then the LinkNodePanel of its node while that is open.
// The fork's line runs from the first branch's node to the last one's. A band, the branch's share of
// clicks from 0 to 1, thickens the line into the node within the same row, so volume never moves anything;
// the share is also written next to the node.
export function LinkRouteBranch({ band, children, ...props }: ComponentProps<'li'> & { band?: number }) {
  return (
    <li {...props} {...stylex.props(styles.branch)}>
      {band !== undefined && band > 0 && (
        <span aria-hidden="true" {...stylex.props(styles.band, styles.thickness(2 + band * 8))} />
      )}
      {children}
    </li>
  )
}

const styles = stylex.create({
  branch: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: space.sm,
    minWidth: 0,
    paddingInlineStart: routeMetrics.connector,
    paddingBottom: { default: space.sm, ':last-child': 0 },
    backgroundImage: { default: line, ':only-child': 'none' },
    backgroundRepeat: 'no-repeat',
    backgroundPosition: { default: '0 0', ':first-child': `0 ${routeMetrics.middle}` },
    backgroundSize: {
      default: `${routeMetrics.line} 100%`,
      ':first-child': `${routeMetrics.line} calc(100% - ${routeMetrics.middle})`,
      ':last-child': `${routeMetrics.line} ${routeMetrics.middle}`,
    },
    '::before': {
      content: '""',
      position: 'absolute',
      top: `calc(${routeMetrics.middle} - ${routeMetrics.line} / 2)`,
      insetInlineStart: routeMetrics.line,
      width: `calc(${routeMetrics.connector} - ${routeMetrics.line} - 4px)`,
      height: routeMetrics.line,
      backgroundColor: border.default,
    },
  },
  band: {
    position: 'absolute',
    top: routeMetrics.middle,
    insetInlineStart: routeMetrics.line,
    width: `calc(${routeMetrics.connector} - ${routeMetrics.line} - 4px)`,
    transform: 'translateY(-50%)',
    borderRadius: radius.full,
    backgroundColor: content.disabled,
  },
  thickness: (height: number) => ({ height }),
})
