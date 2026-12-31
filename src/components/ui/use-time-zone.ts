import { useContext, useSyncExternalStore } from 'react'
import { timeZoneContext } from './time-zone-context'

export function useTimeZone() {
  const source = useContext(timeZoneContext)
  return useSyncExternalStore(source.subscribe, source.getSnapshot, source.getServerSnapshot)
}
