import * as stylex from '@stylexjs/stylex'
import { DashboardShift } from '@/components/layout/dashboard-shift'
import { dashboardTiers } from '@/components/layout/dashboard-tiers.stylex'
import { formatNumber } from '@/components/ui/format-number'
import { content, text } from '@/styles/tokens.stylex'

// Both weeks' clicks behind a mover's change, "1,083 from 1,986", in a column of their own once the card is
// wide enough to spare it; narrower cards keep them in the row's title.
export function HomeMoverPeriods({ clicks, previous }: { clicks: number; previous: number }) {
  return (
    <DashboardShift aria-hidden="true" xstyle={styles.periods}>
      <span {...stylex.props(styles.current)}>{formatNumber(clicks)}</span> from {formatNumber(previous)}
    </DashboardShift>
  )
}

const styles = stylex.create({
  periods: {
    display: { default: 'none', [dashboardTiers.wide]: 'block' },
    justifySelf: 'end',
    whiteSpace: 'nowrap',
    fontSize: text.sm,
    color: content.tertiary,
    fontVariantNumeric: 'tabular-nums',
  },
  current: { color: content.secondary },
})
