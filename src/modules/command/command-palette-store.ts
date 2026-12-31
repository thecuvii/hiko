import { createStore } from 'zustand/vanilla'
import type { CommandStep } from './command-step'

// One palette for the whole workspace; ⌘K and the sidebar launcher open the same one, at its command list.
// The opener is what had focus when it opened, so focus can go back there when it closes.
export const commandPaletteStore = createStore<{
  open: boolean
  step: CommandStep
  opener: HTMLElement | null
}>()(() => ({ open: false, step: { kind: 'root' }, opener: null }))
