import { createContext } from 'react'
import type { MotionValue } from 'motion/react'
import type { DashboardLayout } from './dashboard-layout'

// A bottom corner of the card at a place in a row.
export type DashboardGrip = { row: number; slot: number; corner: 'bottomLeft' | 'bottomRight' }

// What the cards of a DashboardGrid need to show and move their edges: the layout the grid keeps, the fewest
// pixels each widget keeps across and down, the grid's width and gap between widgets, and how to keep a new
// layout. hovered is the corner grip under the pointer and held the one being dragged, which pull stretches with
// the drag and strains past a minimum; still is set when the viewer prefers reduced motion.
export const dashboardResizeContext = createContext<{
  layout: DashboardLayout
  minimums: Readonly<Record<string, { width: number; height: number }>>
  measure: () => { width: number; gap: number } | null
  commit: (layout: DashboardLayout) => void
  hovered: DashboardGrip | null
  held: DashboardGrip | null
  pull: {
    scaleX: MotionValue<number>
    scaleY: MotionValue<number>
    strain: MotionValue<string>
    anchor: MotionValue<string>
  }
  still: boolean
} | null>(null)
