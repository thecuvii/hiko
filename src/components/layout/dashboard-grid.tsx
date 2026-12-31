import * as stylex from '@stylexjs/stylex'
import { useMemo, useState } from 'react'
import { LazyMotion, MotionConfig } from 'motion/react'
import { PointerActivationConstraints } from '@dnd-kit/dom'
import { DragDropProvider, KeyboardSensor, PointerSensor } from '@dnd-kit/react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { space } from '@/styles/tokens.stylex'
import type { DashboardLayout } from './dashboard-layout'
import { dashboardPlacementContext } from './dashboard-placement-context'
import { dashboardPlacements } from './dashboard-placements'
import { dashboardResizeContext } from './dashboard-resize-context'
import { dashboardSettingsContext } from './dashboard-settings-context'
import type { DashboardWidget } from './dashboard-widget'
import { dashboardWidgetContext } from './dashboard-widget-context'
import { useDashboardResize } from './use-dashboard-resize'
import { useDashboardSettings } from './use-dashboard-settings'

// Widgets in rows the viewer resizes and rearranges. The line between two cards of a row moves with the pointer
// and the cards on either side trade the difference; a card's bottom edge makes its row taller or shorter and
// moves the rows below; near the foot of a line both move, and the corner shows a grip. A card carried by its
// title over another trades places with it when each fits the other's place, and the cards show that
// arrangement while it is in the air; dropping keeps it, Escape or leaving the grid puts everything back. Sizes
// stay with the places; settings go with the widgets. Narrow screens stack every card at its row's height. Only
// the widgets in the layout render, each once, so layout changes never render them again.
export function DashboardGrid({
  widgets,
  layout,
  onChange,
}: {
  widgets: readonly DashboardWidget[]
  layout: DashboardLayout
  onChange: (layout: DashboardLayout) => void
}) {
  const [arranging, setArranging] = useState<DashboardLayout | null>(null)
  const minimums = useMemo(
    () => Object.fromEntries(widgets.map((widget) => [widget.id, widget.minimums])),
    [widgets],
  )
  const resize = useDashboardResize({ layout, minimums, onResize: onChange })
  const settings = useDashboardSettings(layout, onChange)
  // Settings changes keep the rows, so they leave every card where it is.
  const rows = (arranging ?? layout).rows
  const placements = useMemo(() => dashboardPlacements(rows), [rows])
  return (
    <DragDropProvider
      sensors={sensors}
      onDragOver={({ operation: { source, target } }) => {
        if (!source) return
        const from = String(source.id)
        const to = target ? String(target.id) : null
        if (!to || !resize.fits(from, to)) setArranging(null)
        else if (to !== from) setArranging(swap(layout, from, to))
      }}
      onDragEnd={({ canceled }) => {
        if (!canceled && arranging) onChange(arranging)
        setArranging(null)
      }}
    >
      <LazyMotion features={loadMotionFeatures} strict>
        <MotionConfig reducedMotion="user">
          <dashboardSettingsContext.Provider value={settings}>
            <dashboardPlacementContext.Provider value={placements.cells}>
              <dashboardResizeContext.Provider value={resize.context}>
                <div {...stylex.props(styles.grid)} style={placements.variables} {...resize.gridProps}>
                  {widgets
                    .filter((widget) => widget.id in placements.cells)
                    .map((widget) => (
                      <dashboardWidgetContext.Provider key={widget.id} value={widget}>
                        {widget.element}
                      </dashboardWidgetContext.Provider>
                    ))}
                </div>
              </dashboardResizeContext.Provider>
            </dashboardPlacementContext.Provider>
          </dashboardSettingsContext.Provider>
        </MotionConfig>
      </LazyMotion>
    </DragDropProvider>
  )
}

// Two widgets trade places, each taking the other's size; their settings are theirs wherever they go.
function swap(layout: DashboardLayout, source: string, target: string): DashboardLayout {
  return {
    ...layout,
    rows: layout.rows.map((row) => ({
      ...row,
      widgets: row.widgets.map((widget) =>
        widget.id === source
          ? { ...widget, id: target }
          : widget.id === target
            ? { ...widget, id: source }
            : widget,
      ),
    })),
  }
}

// The grips' animations load after the page, so its first bundle carries only what draws them at rest.
const loadMotionFeatures = () =>
  import('./dashboard-motion-features').then((loaded) => loaded.dashboardMotionFeatures)

// A mouse or pen drag starts after 6px, so a click on a title stays a click; touch waits for a long press so
// the page still scrolls. From the keyboard, Space lifts a focused title and arrow keys step between cards.
const sensors = [
  PointerSensor.configure({
    activationConstraints: (event) =>
      event.pointerType === 'touch'
        ? [new PointerActivationConstraints.Delay({ value: 250, tolerance: 5 })]
        : [new PointerActivationConstraints.Distance({ value: 6 })],
  }),
  KeyboardSensor,
]

// The track and row templates come from the layout; cards place themselves on them.
const styles = stylex.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: { default: 'var(--dashboard-tracks)', [breakpoints.content]: 'minmax(0, 1fr)' },
    gridTemplateRows: { default: 'var(--dashboard-rows)', [breakpoints.content]: 'none' },
    rowGap: space.xl,
  },
})
