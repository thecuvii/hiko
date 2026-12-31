import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

export function LinkFiltersTabLabel(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.label)} />
}

const styles = stylex.create({
  label: { flexGrow: 1 },
})
