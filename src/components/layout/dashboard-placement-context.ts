import { createContext, type CSSProperties } from 'react'

// Where a widget sits: its place in reading order, its row and its place in that row out of how many, and the
// CSS variables that put its cell there.
export type DashboardPlacement = {
  index: number
  row: number
  slot: number
  count: number
  variables: CSSProperties & Record<`--${string}`, string>
}

// Where each DashboardCard sits, by widget id; a card missing from it is not shown.
export const dashboardPlacementContext = createContext<Readonly<Record<string, DashboardPlacement>>>({})
