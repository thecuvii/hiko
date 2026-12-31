import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { background, content, radius, text } from '@/styles/tokens.stylex'
import { routeMetrics } from './route-metrics.stylex'

// Where every click enters the route: an icon and a label, such as Every click.
export function LinkRouteEntry({ icon, children, ...props }: ComponentProps<'div'> & { icon: ReactNode }) {
  return (
    <div {...props} {...stylex.props(styles.entry)}>
      {icon}
      <span {...stylex.props(styles.label)}>{children}</span>
    </div>
  )
}

const styles = stylex.create({
  entry: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
    height: routeMetrics.node,
    paddingInline: 10,
    boxSizing: 'border-box',
    borderRadius: radius.md,
    color: content.primary,
    backgroundColor: background.inset,
  },
  label: { fontSize: text.sm, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' },
})
