import { useEffect } from 'react'
import { viewerTimeZoneStore } from './viewer-time-zone-store'

// Follow device changes after hydration, including returning to a tab after travelling.
export function useRememberTimeZone() {
  useEffect(() => {
    const refresh = () => viewerTimeZoneStore.refresh()
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    refresh()
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])
}
