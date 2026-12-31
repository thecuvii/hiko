import { useStore } from 'zustand'
import { commandPaletteStore } from './command-palette-store'
import type { CommandStep } from './command-step'
import { openCommandPalette } from './open-command-palette'

// Opens the palette at its command list, moves between its steps and closes it. leave closes it after a
// command took the person elsewhere, such as another page or the composer, so focus stays where that went.
export function useCommandPalette() {
  return {
    open: useStore(commandPaletteStore, (state) => state.open),
    step: useStore(commandPaletteStore, (state) => state.step),
    opener: useStore(commandPaletteStore, (state) => state.opener),
    show: openCommandPalette,
    hide: () => commandPaletteStore.setState({ open: false }),
    leave: () => commandPaletteStore.setState({ open: false, opener: null }),
    go: (step: CommandStep) => commandPaletteStore.setState({ step }),
  }
}
