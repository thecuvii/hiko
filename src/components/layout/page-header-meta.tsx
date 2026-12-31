import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'

// Quiet facts after the title, such as a count or status badges.
export function PageHeaderMeta(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.meta)} />
}

const styles = stylex.create({
  // Facts sit apart so neighbours such as a status and a count never read as one phrase.
  meta: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.md,
    fontSize: text.sm,
    color: content.secondary,
  },
})
