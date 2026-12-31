import { useEffect, useState, type RefObject } from 'react'
import { createDashboardShifts } from './create-dashboard-shifts'

// The registry a card's DashboardShift parts join; see createDashboardShifts.
export function useDashboardShifts(probe: RefObject<HTMLElement | null>) {
  const [shifts] = useState(createDashboardShifts)
  useEffect(() => {
    if (!probe.current) return
    return shifts.watch(probe.current)
  }, [shifts, probe])
  return shifts.registry
}
