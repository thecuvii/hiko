import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content } from '@/styles/tokens.stylex'

// The skipped row's number in the file, in a fixed column so the reasons line up.
export function LinkImportProblemRowNumber(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.number)} />
}

const styles = stylex.create({
  number: { flexShrink: 0, width: 56, color: content.tertiary, fontVariantNumeric: 'tabular-nums' },
})
