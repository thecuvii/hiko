import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, radius } from '@/styles/tokens.stylex'

// A scrolling list of LinkImportProblem rows; name it with aria-label.
export function LinkImportProblems(props: ComponentProps<'ul'>) {
  return <ul {...props} {...stylex.props(styles.problems)} />
}

const styles = stylex.create({
  problems: {
    margin: 0,
    padding: 0,
    listStyle: 'none',
    maxHeight: 240,
    overflowY: 'auto',
    borderRadius: radius.md,
    backgroundColor: background.inset,
  },
})
