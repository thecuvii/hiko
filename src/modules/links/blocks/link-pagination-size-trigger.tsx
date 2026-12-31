import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { SelectTrigger } from '@/components/ui/select-trigger'

// The trigger of the page size select, at a fixed width.
export function LinkPaginationSizeTrigger(props: Omit<ComponentProps<typeof SelectTrigger>, 'xstyle'>) {
  return <SelectTrigger {...props} xstyle={styles.trigger} />
}

const styles = stylex.create({
  trigger: { width: 140, flexShrink: 0 },
})
