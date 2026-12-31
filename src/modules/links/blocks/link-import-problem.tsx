import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space, text } from '@/styles/tokens.stylex'

// One row that needs attention: a LinkImportProblemRowNumber, the reason, then optional LinkImportProblemActions.
export function LinkImportProblem(props: ComponentProps<'li'>) {
  return <li {...props} {...stylex.props(styles.problem)} />
}

const styles = stylex.create({
  problem: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    boxSizing: 'border-box',
    minHeight: 36,
    paddingBlock: 4,
    paddingInline: space.md,
    fontSize: text.sm,
  },
})
