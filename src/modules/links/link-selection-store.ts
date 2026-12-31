import { createStore } from 'zustand/vanilla'

// Links checked on the Links page, outside React state so the bulk bar and Cmd+K act on the same set.
export const linkSelectionStore = createStore<{ ids: string[]; anchor: string | null }>()(() => ({
  ids: [],
  anchor: null,
}))
