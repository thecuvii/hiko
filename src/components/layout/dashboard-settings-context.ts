import { createContext } from 'react'

// Where the widgets of a DashboardGrid read and change the settings saved with the layout. A widget subscribes
// to its own setting, so other changes to the layout never render it again.
export const dashboardSettingsContext = createContext<{
  read: (id: string, key: string) => string | undefined
  write: (id: string, key: string, value: string) => void
  subscribe: (listener: () => void) => () => void
} | null>(null)
