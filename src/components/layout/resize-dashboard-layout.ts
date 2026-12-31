import { dashboardTallestRow, type DashboardLayout } from './dashboard-layout'
import { dashboardLeastHeight } from './dashboard-least-height'

// A layout after moving edges of one row by a distance in pixels. line, when given, is the line before the
// widget at that place in the row, which the widgets on either side of it trade; with height the row grows or
// shrinks, pushing the rows below. room is the grid's width and the gap between widgets. No widget goes below its
// minimum and no row past the tallest a row may be; how far each axis fell short of its distance because of that
// comes back too.
export function resizeDashboardLayout(
  layout: DashboardLayout,
  minimums: Readonly<Record<string, { width: number; height: number }>>,
  handle: { row: number; line?: number; height: boolean },
  room: { width: number; gap: number },
  distance: { x: number; y: number },
) {
  const row = layout.rows[handle.row]
  const count = row.widgets.length
  const total = row.widgets.reduce((sum, widget) => sum + widget.size, 0)
  // A width in pixels as a size: a widget also covers half a gap on each side it shares with another.
  const toSize = (pixels: number) => (pixels / room.width) * total
  const covered = (slot: number, width: number) =>
    toSize(width + ((slot > 0 ? 1 : 0) + (slot < count - 1 ? 1 : 0)) * (room.gap / 2))
  let widgets = row.widgets
  let shortX = 0
  if (handle.line !== undefined) {
    const line = handle.line
    const pair = widgets[line - 1].size + widgets[line].size
    const least = covered(line - 1, minimums[widgets[line - 1].id]?.width ?? 0)
    const most = pair - covered(line, minimums[widgets[line].id]?.width ?? 0)
    const wanted = widgets[line - 1].size + toSize(distance.x)
    if (least > most) shortX = distance.x
    else {
      const size = Math.min(Math.max(wanted, least), most)
      shortX = ((wanted - size) / total) * room.width
      widgets = widgets.map((widget, slot) =>
        slot === line - 1 ? { ...widget, size } : slot === line ? { ...widget, size: pair - size } : widget,
      )
    }
  }
  let height = row.height
  let shortY = 0
  if (handle.height) {
    const wanted = row.height + distance.y
    height = Math.min(Math.max(wanted, dashboardLeastHeight(row, minimums)), dashboardTallestRow)
    shortY = wanted - height
  }
  return {
    layout: {
      ...layout,
      rows: layout.rows.map((current, index) => (index === handle.row ? { height, widgets } : current)),
    },
    shortfall: { x: shortX, y: shortY },
  }
}
