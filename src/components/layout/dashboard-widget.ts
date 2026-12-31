import type { ReactNode } from 'react'

// A widget as a dashboard knows it: its id, which is also its key in layouts; the title and icon on its card;
// the smallest box, in pixels, its most compact tier still works in; and the widget itself, rendered once and
// kept while layouts change around it.
export type DashboardWidget = {
  id: string
  title: string
  icon: ReactNode
  minimums: { width: number; height: number }
  element: ReactNode
}
