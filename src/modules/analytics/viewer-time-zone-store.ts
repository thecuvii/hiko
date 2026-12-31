import { validTimeZone } from '@/server/valid-time-zone'

let initial: string | undefined
let current: string | undefined
const listeners = new Set<() => void>()
const yearSeconds = 60 * 60 * 24 * 365

const initialSnapshot = () => {
  if (initial !== undefined) return initial
  const fromDocument = document.documentElement.dataset.timeZone
  const device = Intl.DateTimeFormat().resolvedOptions().timeZone
  initial =
    fromDocument && validTimeZone(fromDocument) ? fromDocument : validTimeZone(device) ? device : 'UTC'
  return initial
}

// Keep the document snapshot separate: a late streamed boundary must hydrate in its original zone.
export const viewerTimeZoneStore = {
  getInitialSnapshot: initialSnapshot,
  getSnapshot: () => current ?? initialSnapshot(),
  subscribe: (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  refresh: () => {
    const device = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (!validTimeZone(device)) return
    const previous = current ?? initialSnapshot()
    current = device
    const secure = location.protocol === 'https:' ? '; Secure' : ''
    document.cookie = `hiko-time-zone=${encodeURIComponent(device)}; Path=/; SameSite=Lax; Max-Age=${yearSeconds}${secure}`
    if (device !== previous) listeners.forEach((notify) => notify())
  },
}
