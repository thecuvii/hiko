import { useCallback } from 'react'
import { useStore } from 'zustand'
import { linkSelectionStore } from './link-selection-store'
import { selectRange } from './select-range'

// The checked links among those shown. Checked links that left the page after a refetch are never acted on.
export function useLinkSelection(ids: string[]) {
  const checked = useStore(linkSelectionStore, (state) => state.ids)
  const selected = checked.filter((id) => ids.includes(id))
  const select = (next: string[]) => linkSelectionStore.setState({ ids: next, anchor: null })
  // Stable, so rows that did not change skip rendering when one is toggled.
  const toggle = useCallback(
    (id: string, on: boolean, shift: boolean) =>
      linkSelectionStore.setState((current) => ({
        ids: selectRange(
          ids,
          current.ids.filter((item) => ids.includes(item)),
          current.anchor,
          id,
          on,
          shift,
        ),
        anchor: id,
      })),
    [ids],
  )
  return { selected, select, toggle }
}
