import { useEffect, useState } from 'react'
import type { DashboardLayout } from './dashboard-layout'

// The settings store a DashboardGrid hands its widgets. It holds the latest layout outside React and tells
// subscribers when it changes, so each widget renders again only when its own setting does.
export function useDashboardSettings(layout: DashboardLayout, onChange: (layout: DashboardLayout) => void) {
  const [store] = useState(() => {
    let latest = { layout, onChange }
    const listeners = new Set<() => void>()
    return {
      update: (next: typeof latest) => {
        latest = next
        for (const listener of listeners) listener()
      },
      read: (id: string, key: string) => latest.layout.settings?.[id]?.[key],
      write: (id: string, key: string, value: string) => {
        const { settings } = latest.layout
        latest.onChange({
          ...latest.layout,
          settings: { ...settings, [id]: { ...settings?.[id], [key]: value } },
        })
      },
      subscribe: (listener: () => void) => {
        listeners.add(listener)
        return () => {
          listeners.delete(listener)
        }
      },
    }
  })
  // The store lives outside React, so the grid keeps it in step with each layout it renders.
  useEffect(() => store.update({ layout, onChange }), [store, layout, onChange])
  return store
}
