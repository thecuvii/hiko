import { getCookie } from '@tanstack/react-start/server'
import { homeGridCookie } from './home-grid-cookie'

// The saved Home grid the request carries.
export function readHomeGridCookieServer() {
  return getCookie(homeGridCookie)
}
