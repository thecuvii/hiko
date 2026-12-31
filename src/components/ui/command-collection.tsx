import { Autocomplete } from '@base-ui/react/autocomplete'
import type { ComponentProps } from 'react'

// Renders the enclosing CommandGroup's items through its child function.
export function CommandCollection(props: ComponentProps<typeof Autocomplete.Collection>) {
  return <Autocomplete.Collection {...props} />
}
