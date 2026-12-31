import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { DashboardShift } from '@/components/layout/dashboard-shift'
import { dashboardTiers } from '@/components/layout/dashboard-tiers.stylex'

// A recent link's daily clicks between its identity and its count, empty while analytics are unavailable. A
// compact card leaves the trend out before the link runs short, and brings it back as it widens.
export function HomeLinkListTrend({ children }: { children?: ReactNode }) {
  return <DashboardShift xstyle={styles.trend}>{children}</DashboardShift>
}

const styles = stylex.create({
  trend: { display: { default: 'block', [dashboardTiers.compact]: 'none' } },
})
