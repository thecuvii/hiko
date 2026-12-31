import { createContext } from 'react'
import type { DashboardWidget } from './dashboard-widget'

// The widget a DashboardGrid is rendering, so its card and settings know whose they are.
export const dashboardWidgetContext = createContext<DashboardWidget | null>(null)
