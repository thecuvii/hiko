import { useSyncExternalStore } from 'react'
import { readTheme } from './read-theme'
import { themeStore } from './theme-store'

// The chosen color theme, read from the request cookie on the server and the document cookie in the browser,
// so server markup and hydration agree.
export function useTheme() {
  return useSyncExternalStore(themeStore.subscribe, readTheme, readTheme)
}
