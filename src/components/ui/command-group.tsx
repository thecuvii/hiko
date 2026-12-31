import { Autocomplete } from '@base-ui/react/autocomplete'
import type { ComponentProps } from 'react'

// One labelled set of items: a CommandGroupLabel, then a CommandCollection over the group's items.
export function CommandGroup(props: ComponentProps<typeof Autocomplete.Group>) {
  return <Autocomplete.Group {...props} />
}
