import { createIsomorphicFn } from '@tanstack/react-start'
import { homeGridCookie } from './home-grid-cookie'
import { readHomeGridCookieServer } from './read-home-grid-cookie.server'

// The saved Home grid: from the request while rendering on the server, from the document in the browser, so
// hydration starts from the arrangement the server drew.
export const readHomeGridCookie = createIsomorphicFn()
  .server(readHomeGridCookieServer)
  .client(() => {
    const raw = document.cookie
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${homeGridCookie}=`))
      ?.slice(homeGridCookie.length + 1)
    return raw === undefined ? undefined : decodeURIComponent(raw)
  })
