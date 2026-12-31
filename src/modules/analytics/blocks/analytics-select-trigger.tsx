import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { SelectTrigger } from '@/components/ui/select-trigger'

// The fixed-width trigger the report's tool selects share, so the header row does not jump between choices.
export function AnalyticsSelectTrigger(props: Omit<ComponentProps<typeof SelectTrigger>, 'xstyle'>) {
  return <SelectTrigger {...props} xstyle={styles.trigger} />
}

const styles = stylex.create({
  trigger: { width: 168, flexShrink: 0 },
})
