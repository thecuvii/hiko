import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { SelectTrigger } from '@/components/ui/select-trigger'

// The trigger of one audit log filter, at the width the filter bar gives each.
export function AuditFilterTrigger(props: Omit<ComponentProps<typeof SelectTrigger>, 'xstyle'>) {
  return <SelectTrigger {...props} xstyle={styles.trigger} />
}

const styles = stylex.create({
  trigger: { width: 200, maxWidth: '100%' },
})
