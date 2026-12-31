import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'

// A quiet tip after the bar's actions, such as which shortcut also acts on the selection.
export function LinkSelectionBarHint(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.hint)} />
}

const styles = stylex.create({
  hint: { marginInline: space.sm, fontSize: text.xs, color: content.tertiary },
})
