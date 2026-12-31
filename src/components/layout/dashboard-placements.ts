import type { CSSProperties } from 'react'
import type { DashboardLayout } from './dashboard-layout'
import type { DashboardPlacement } from './dashboard-placement-context'

// How a layout's rows sit on the grid. The grid has many narrow columns of equal width; each row covers them all,
// its widgets taking runs of them in proportion to their sizes, so a widget's width moves in steps of a fraction
// of a pixel. The grid and each cell get the CSS variables that lay them out.
export function dashboardPlacements(rows: DashboardLayout['rows']) {
  const cells: Record<string, DashboardPlacement> = {}
  let index = 0
  rows.forEach((row, rowIndex) => {
    const total = row.widgets.reduce((sum, widget) => sum + widget.size, 0)
    let covered = 0
    let share = 0
    row.widgets.forEach((widget, slot) => {
      share += widget.size
      const end = slot === row.widgets.length - 1 ? columns : Math.round((share / total) * columns)
      cells[widget.id] = {
        index: index++,
        row: rowIndex,
        slot,
        count: row.widgets.length,
        variables: {
          '--dashboard-row': String(rowIndex + 1),
          '--dashboard-span': `${covered + 1} / span ${Math.max(1, end - covered)}`,
          '--dashboard-height': `${row.height}px`,
        },
      }
      covered = end
    })
  })
  const variables: CSSProperties & Record<`--${string}`, string> = {
    '--dashboard-tracks': `repeat(${columns}, minmax(0, 1fr))`,
    '--dashboard-rows': rows.map((row) => `${row.height}px`).join(' '),
  }
  return { cells, variables }
}

const columns = 1000
