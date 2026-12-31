import { themeCookie } from './theme-cookie'

export type Theme = 'system' | 'light' | 'dark'

const listeners = new Set<() => void>()
const yearSeconds = 60 * 60 * 24 * 365

// Per-browser preference. The cookie is the only copy, so server markup already carries it; components read
// it through useTheme.
export const themeStore = {
  subscribe: (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  setTheme: (theme: Theme) => {
    const secure = location.protocol === 'https:' ? '; Secure' : ''
    document.cookie =
      theme === 'system'
        ? `${themeCookie}=; Path=/; SameSite=Lax; Max-Age=0`
        : `${themeCookie}=${theme}; Path=/; SameSite=Lax; Max-Age=${yearSeconds}${secure}`
    listeners.forEach((notify) => notify())
  },
}
