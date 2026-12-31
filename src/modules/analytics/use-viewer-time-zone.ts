import { useSyncExternalStore } from 'react'
import { viewerTimeZone } from './viewer-time-zone'
import { viewerTimeZoneStore } from './viewer-time-zone-store'

const serverSnapshot = () =>
  import.meta.env.SSR ? viewerTimeZone() : viewerTimeZoneStore.getInitialSnapshot()

// The first hydration uses the document zone; later renders follow the actual device zone.
export function useViewerTimeZone() {
  return useSyncExternalStore(viewerTimeZoneStore.subscribe, viewerTimeZone, serverSnapshot)
}
