import * as stylex from '@stylexjs/stylex'
import { RadioGroup } from '@/components/ui/radio-group'
import type { ComponentProps } from 'react'

// One choice among a filter's values, as tightly packed LinkFiltersOption rows.
export function LinkFiltersRadioGroup(props: Omit<ComponentProps<typeof RadioGroup<string>>, 'xstyle'>) {
  return <RadioGroup {...props} xstyle={styles.group} />
}

const styles = stylex.create({
  group: { gap: 2 },
})
