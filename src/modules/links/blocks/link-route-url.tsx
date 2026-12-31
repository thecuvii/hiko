import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// A destination at the end of a branch, cut to one line; the full URL is its title.
export function LinkRouteUrl(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.url)} />
}

const styles = stylex.create({
  url: {
    maxWidth: 420,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontSize: text.md,
    color: content.primary,
  },
})
