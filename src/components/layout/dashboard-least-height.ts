import type { DashboardRow } from './dashboard-layout'
import type { DashboardWidget } from './dashboard-widget'

// The shortest a row may be made: the tallest minimum among its widgets.
export function dashboardLeastHeight(
  row: DashboardRow,
  minimums: Readonly<Record<string, DashboardWidget['minimums']>>,
) {
  return Math.max(0, ...row.widgets.map((widget) => minimums[widget.id]?.height ?? 0))
}
