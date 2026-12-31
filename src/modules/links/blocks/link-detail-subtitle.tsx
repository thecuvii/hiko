import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'

// A line under a link's title, such as its short link, status and LinkDetailDestination, or its tags and note.
// Parts wrap as a whole onto the next line.
export function LinkDetailSubtitle(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.subtitle)} />
}

const styles = stylex.create({
  subtitle: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: space.md,
    rowGap: space.xs,
    minWidth: 0,
    minHeight: 24,
    fontSize: text.md,
    color: content.secondary,
  },
})
