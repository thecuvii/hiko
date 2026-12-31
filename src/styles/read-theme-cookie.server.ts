import { getCookie } from '@tanstack/react-start/server'
import { themeCookie } from './theme-cookie'

// The chosen theme the request carries.
export function readThemeCookieServer() {
  return getCookie(themeCookie)
}
