import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { SelectTrigger } from '@/components/ui/select-trigger'

// A role select sized to sit among a member row's actions.
export function MemberRoleTrigger(props: Omit<ComponentProps<typeof SelectTrigger>, 'xstyle'>) {
  return <SelectTrigger {...props} xstyle={styles.trigger} />
}

const styles = stylex.create({
  trigger: { width: 120 },
})
