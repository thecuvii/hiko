import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { SelectTrigger } from '@/components/ui/select-trigger'

// The trigger of a column's field select, at a fixed width so the mapping lines up.
export function LinkImportFieldTrigger(props: Omit<ComponentProps<typeof SelectTrigger>, 'xstyle'>) {
  return <SelectTrigger {...props} xstyle={styles.trigger} />
}

const styles = stylex.create({
  trigger: { width: 168, flexShrink: 0 },
})
