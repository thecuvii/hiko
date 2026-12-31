import { useEffect } from 'react'
import { commandPaletteStore } from './command-palette-store'
import { openCommandPalette } from './open-command-palette'

// ⌘K, or Ctrl+K off Apple devices, opens the palette from anywhere in the workspace, even while typing in a
// field, and closes it again.
export function useCommandShortcut() {
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== 'k' ||
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        event.shiftKey
      )
        return
      event.preventDefault()
      if (commandPaletteStore.getState().open) commandPaletteStore.setState({ open: false })
      else openCommandPalette()
    }
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
}
