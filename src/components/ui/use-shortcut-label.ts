import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const apple = () => /Mac|iPhone|iPad/.test(navigator.userAgent)

// A Cmd or Ctrl shortcut as this device names it: "⌘K" or "⌘⏎" on Apple keyboards, "Ctrl+K" or "Ctrl+Enter"
// elsewhere. The server renders the Apple form.
export function useShortcutLabel(key: string) {
  const isApple = useSyncExternalStore(subscribe, apple, () => true)
  return isApple ? `⌘${key === 'Enter' ? '⏎' : key}` : `Ctrl+${key}`
}
