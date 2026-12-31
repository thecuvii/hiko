import { commandPaletteStore } from './command-palette-store'

// Opens the palette at its command list, remembering what had focus.
export const openCommandPalette = () =>
  commandPaletteStore.setState({
    open: true,
    step: { kind: 'root' },
    opener: document.activeElement instanceof HTMLElement ? document.activeElement : null,
  })
