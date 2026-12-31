import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// Pick a filter in LinkFiltersTabs on the left, set its value in LinkFiltersOptions on the right.
export function LinkFiltersPanel(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.panel)} />
}

const styles = stylex.create({
  panel: { display: 'grid', gridTemplateColumns: '156px minmax(0, 1fr)', minHeight: 200 },
})
