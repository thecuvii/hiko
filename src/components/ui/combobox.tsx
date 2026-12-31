import { Combobox as BaseCombobox } from '@base-ui/react/combobox'

// Owns the value and the typed text; pass items so ComboboxList can render them.
export function Combobox<Value, Multiple extends boolean | undefined = false>(
  props: BaseCombobox.Root.Props<Value, Multiple>,
) {
  return <BaseCombobox.Root {...props} />
}
