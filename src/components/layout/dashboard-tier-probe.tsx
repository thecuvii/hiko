import * as stylex from '@stylexjs/stylex'
import type { Ref } from 'react'
import { dashboardTiers } from './dashboard-tiers.stylex'

// A hidden mark in a card's body whose size the dashboard-body container queries set, one pixel step per tier:
// 1px compact, 2px regular, 3px wide across; 1px short, 2px regular, 3px tall down. It changes size only when
// a container query flips, so watching it tells code about a tier crossing without measuring anything else.
export function DashboardTierProbe({ ref }: { ref: Ref<HTMLSpanElement> }) {
  return <span ref={ref} aria-hidden="true" {...stylex.props(styles.probe)} />
}

const styles = stylex.create({
  probe: {
    position: 'absolute',
    top: 0,
    left: 0,
    visibility: 'hidden',
    pointerEvents: 'none',
    width: { default: 2, [dashboardTiers.compact]: 1, [dashboardTiers.wide]: 3 },
    height: { default: 2, [dashboardTiers.short]: 1, [dashboardTiers.tall]: 3 },
  },
})
