import { createContext } from 'react'

export type DashboardShiftRegistry = {
  // Starts following a part; returns how to stop.
  add: (element: HTMLElement, resize: boolean) => () => void
  // Notes that a render may have moved parts, so they are read again.
  record: () => void
}

// The DashboardShift parts in a card, kept by its DashboardCard; outside a card, parts do not animate.
export const dashboardShiftContext = createContext<DashboardShiftRegistry | null>(null)
