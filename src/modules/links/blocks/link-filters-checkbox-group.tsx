import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// Several of a filter's values at once, as LinkFiltersOption rows; name it with role="group" and aria-label.
export function LinkFiltersCheckboxGroup(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.group)} />
}

const styles = stylex.create({
  group: { display: 'flex', flexDirection: 'column', gap: 2 },
})
