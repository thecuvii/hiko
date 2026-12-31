import { createIsomorphicFn } from '@tanstack/react-start'
import type { Theme } from './theme-store'
import { themeCookie } from './theme-cookie'
import { readThemeCookieServer } from './read-theme-cookie.server'

// The chosen theme: from the request while rendering on the server, from the document in the browser, so
// hydration starts from the theme the server drew.
export const readTheme = createIsomorphicFn()
  .server(() => parse(readThemeCookieServer()))
  .client(() =>
    parse(
      document.cookie
        .split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${themeCookie}=`))
        ?.slice(themeCookie.length + 1),
    ),
  )

function parse(raw: string | undefined): Theme {
  return raw === 'light' || raw === 'dark' ? raw : 'system'
}
