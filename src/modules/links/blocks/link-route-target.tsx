import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { ChevronRightIcon } from '@/components/icons/chevron-right-icon'
import { border, content, radius, space } from '@/styles/tokens.stylex'
import { routeMetrics } from './route-metrics.stylex'

// Where a branch ends, after an arrow: a LinkRouteUrl, a LinkRouteCard or a short note. A band, the
// branch's share of clicks from 0 to 1, thickens the arrow like the line into its node.
export function LinkRouteTarget({ band, children, ...props }: ComponentProps<'div'> & { band?: number }) {
  return (
    <div {...props} {...stylex.props(styles.target)}>
      <span aria-hidden="true" {...stylex.props(styles.arrow)}>
        <span
          {...stylex.props(
            styles.shaft,
            band !== undefined && band > 0 && [styles.banded, styles.thickness(2 + band * 8)],
          )}
        />
        <ChevronRightIcon xstyle={styles.head} />
      </span>
      <span {...stylex.props(styles.content)}>{children}</span>
    </div>
  )
}

const styles = stylex.create({
  target: { display: 'flex', alignItems: 'flex-start', minWidth: 0 },
  arrow: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    height: routeMetrics.node,
    paddingInline: space.xs,
    color: content.disabled,
  },
  banded: { borderRadius: radius.full, backgroundColor: content.disabled },
  thickness: (height: number) => ({ height }),
  shaft: { width: 20, height: routeMetrics.line, backgroundColor: border.default },
  head: { marginInlineStart: -10 },
  content: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: space.sm,
    minWidth: 0,
    minHeight: routeMetrics.node,
  },
})
