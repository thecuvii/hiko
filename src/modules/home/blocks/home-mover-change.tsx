import * as stylex from '@stylexjs/stylex'
import { formatDifference } from '@/components/charts/format-difference'
import { DashboardShift } from '@/components/layout/dashboard-shift'
import { dashboardTiers } from '@/components/layout/dashboard-tiers.stylex'
import { state, text } from '@/styles/tokens.stylex'

// A mover's change as a number alone, for a compact card with no room for its bar.
export function HomeMoverChange({ change }: { change: number }) {
  return (
    <DashboardShift
      aria-hidden="true"
      xstyle={[styles.change, change > 0 ? styles.gain : change < 0 && styles.loss]}
    >
      {formatDifference(change)}
    </DashboardShift>
  )
}

const styles = stylex.create({
  change: {
    display: { default: 'none', [dashboardTiers.compact]: 'block' },
    justifySelf: 'end',
    fontSize: text.sm,
    fontWeight: 500,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  },
  gain: { color: state.successForeground },
  loss: { color: state.errorText },
})
