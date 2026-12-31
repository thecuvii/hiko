import { getRequest } from '@tanstack/react-start/server'
import { validTimeZone } from '@/server/valid-time-zone'

const cookieName = 'hiko-time-zone'

// Cookie first, then Cloudflare's edge guess, then UTC — never trust an invalid name.
export function readViewerTimeZone() {
  const request = getRequest()
  const raw = request.headers
    .get('cookie')
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1)
  if (raw) {
    try {
      const decoded = decodeURIComponent(raw)
      if (validTimeZone(decoded)) return decoded
    } catch {
      // Bad percent-encoding; fall through.
    }
  }
  const fromCf = request.cf?.timezone
  if (typeof fromCf === 'string' && validTimeZone(fromCf)) return fromCf
  return 'UTC'
}
