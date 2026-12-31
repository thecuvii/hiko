import { Select as BaseSelect } from '@base-ui/react/select'

// Owns the value; pass items so SelectValue shows the chosen label.
export function Select<Value, Multiple extends boolean | undefined = false>(
  props: BaseSelect.Root.Props<Value, Multiple>,
) {
  return <BaseSelect.Root {...props} />
}
