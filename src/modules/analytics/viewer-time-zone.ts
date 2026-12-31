import { createIsomorphicFn } from '@tanstack/react-start'
import { readViewerTimeZone } from './read-viewer-time-zone.server'
import { viewerTimeZoneStore } from './viewer-time-zone-store'

// Effective zone for Query keys: SSR value on the document, or the device after a client-only paint.
export const viewerTimeZone = createIsomorphicFn()
  .server(readViewerTimeZone)
  .client(viewerTimeZoneStore.getSnapshot)
