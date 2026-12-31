import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// The fixes offered for a LinkImportProblem, such as "Use pricing-2" and "Skip row", at the end of its line.
export function LinkImportProblemActions(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.actions)} />
}

const styles = stylex.create({
  actions: { display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0, marginInlineStart: 'auto' },
})
