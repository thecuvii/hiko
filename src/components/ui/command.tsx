import { Autocomplete } from '@base-ui/react/autocomplete'
import type { ReactNode } from 'react'

// Owns the typed query and keyboard highlight for a CommandInput and its CommandList. The caller decides
// what matches: items are shown as given, grouped as { items } objects. Choosing an item never rewrites the
// query, and Enter activates the highlighted item.
export function Command<Group extends { items: readonly unknown[] }>({
  items,
  value,
  onValueChange,
  children,
}: {
  items: readonly Group[]
  value: string
  onValueChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <Autocomplete.Root
      open
      inline
      items={items}
      filter={null}
      autoHighlight="always"
      keepHighlight
      value={value}
      onValueChange={(next, details) => {
        if (details.reason !== 'item-press') onValueChange(next)
      }}
    >
      {children}
    </Autocomplete.Root>
  )
}
